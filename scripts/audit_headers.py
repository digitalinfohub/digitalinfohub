#!/usr/bin/env python3
"""Audit every page's header at phone and desktop widths.

Checks, per page and viewport:
  * horizontal overflow (page wider than the viewport)
  * header items overlapping each other (brand / nav / actions)
  * clipped or hidden navigation (links cut off, or no nav at all)
  * a sticky/fixed header covering the top of the page content
  * the compact site bar covering a full-screen page's own HUD

Usage:
  python3 scripts/audit_headers.py            # all sitemap pages
  python3 scripts/audit_headers.py --quick    # 8 representative pages
"""
import json
import re
import sys
from pathlib import Path
from xml.etree import ElementTree

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
BASE = "http://127.0.0.1:3000"
VIEWPORTS = [(390, 844), (1440, 900)]

QUICK = [
    "/", "/blog", "/software/invoice", "/techtopics", "/games", "/games/block-defender",
    "/vrgames/neon-breach", "/digi",
]

# Overlays that hug the top edge on purpose (toasts, ambient art) are not headers.
IGNORE = re.compile(r"ambient|toast|scrim|dih-imnav-panel|dih-ad", re.I)

CHECK_JS = r"""
() => {
  const out = {overflow: [], headerOverlap: [], nav: {}, cover: [], hud: []};
  const vw = window.innerWidth;
  const rect = (el) => el.getBoundingClientRect();
  const visible = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
  };
  const overlap = (a, b) => {
    const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return x > 2 && y > 2 ? x * y : 0;
  };

  /* 1. horizontal overflow ------------------------------------------------- */
  const docOverflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (docOverflow > 1) {
    out.docOverflow = docOverflow;
    const offenders = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (offenders.length > 6) return;
      if (!visible(el)) return;
      if (el.closest('.dih-imnav-panel')) return;
      const r = rect(el);
      if (r.right > vw + 1 && r.left < vw) {
        offenders.push({tag: el.tagName.toLowerCase(), cls: (el.className || '').toString().slice(0, 60), right: Math.round(r.right)});
      }
    });
    out.overflow = offenders;
  }

  /* 2. header items -------------------------------------------------------- */
  const header = document.querySelector('.dih-header, .dih-imnav, .dg-top');
  if (!header) {
    out.nav.missingHeader = true;
  } else {
    out.headerTag = header.className;
    const hr = rect(header);
    out.header = {top: Math.round(hr.top), bottom: Math.round(hr.bottom), height: Math.round(hr.height)};
    const items = [];
    const add = (sel, name) => {
      const el = header.querySelector(sel);
      if (el && visible(el)) items.push({name, el});
    };
    add('.dih-brand, .dih-imnav-brand, .dg-brand', 'brand');
    add('.dih-nav, .dih-imnav-links', 'nav');
    add('.dih-actions, .dih-imnav-actions, .dg-tools', 'actions');
    add('.dg-clock', 'clock');
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = rect(items[i].el), b = rect(items[j].el);
        if (overlap(a, b) > 24) out.headerOverlap.push(items[i].name + '×' + items[j].name);
        /* Inside the header every item must stay inside its height. */
      }
    }
    const nav = header.querySelector('.dih-nav, .dih-imnav-links');
    const burger = header.querySelector('.dih-burger, .dih-imnav-burger');
    const trigger = header.querySelector('[data-imnav-open]');
    const navShown = nav && visible(nav);
    const burgerShown = burger && visible(burger);
    out.nav = {
      links: nav ? nav.querySelectorAll('a').length : 0,
      navShown: !!navShown,
      burgerShown: !!burgerShown,
      triggerShown: !!(trigger && visible(trigger)),
      clipped: nav && visible(nav) ? nav.scrollWidth - nav.clientWidth : 0,
    };
    if (!navShown && !burgerShown && !out.nav.triggerShown) out.nav.noWayIn = true;
    /* brand must not be pushed out of the header box */
    const brand = header.querySelector('.dih-brand, .dih-imnav-brand, .dg-brand');
    if (brand && visible(brand)) {
      const br = rect(brand);
      if (br.right > hr.right + 1 || br.left < hr.left - 1) out.nav.brandClip = true;
    }
  }

  /* 3. header covering page content --------------------------------------- */
  if (header) {
    const pos = getComputedStyle(header).position;
    const hr = rect(header);
    if (pos === 'fixed' && !header.classList.contains('dih-imnav')) {
      const targets = document.querySelectorAll('main, .shell, .article, .dih-main');
      targets.forEach((t) => {
        if (!visible(t)) return;
        const tr = rect(t);
        if (tr.top < hr.bottom - 1 && tr.height > hr.height) {
          out.cover.push({tag: t.tagName.toLowerCase(), cls: (t.className || '').toString().slice(0, 50), gap: Math.round(hr.bottom - tr.top)});
        }
      });
    }
  }

  /* 4. compact site bar vs the page's own HUD ----------------------------- */
  const imnav = document.querySelector('.dih-imnav');
  if (imnav) {
    const nr = rect(imnav);
    const huds = document.querySelectorAll('.hud-top, #hud-container, #hud-root > :first-child, #ui-root > :first-child, header.fixed, .hud-header');
    huds.forEach((h) => {
      if (!visible(h) || h.closest('.dih-imnav')) return;
      const r = rect(h);
      /* Only the top HUD stack matters: it starts at the top of the page. */
      if (r.top > nr.top && r.top < nr.bottom - 1 && r.height > 0) {
        out.hud.push({tag: h.tagName.toLowerCase(), id: h.id || '', cls: (h.className || '').toString().slice(0, 50), top: Math.round(r.top), navBottom: Math.round(nr.bottom)});
      }
      if (overlap(r, nr) > 24 && r.top < nr.bottom) {
        out.hud.push({tag: h.tagName.toLowerCase(), id: h.id || '', cls: (h.className || '').toString().slice(0, 50), overlaps: true});
      }
    });
  }
  return out;
}
"""


def urls(quick: bool) -> list:
    if quick:
        return QUICK
    paths = []
    sitemap = ROOT / "sitemap.xml"
    if sitemap.exists():
        tree = ElementTree.parse(sitemap)
        for loc in tree.iter():
            if loc.tag.endswith("loc") and loc.text:
                path = re.sub(r"^https?://[^/]+", "", loc.text.strip())
                if path and not path.startswith("/_"):
                    paths.append(path or "/")
    extra = [
        "/", "/digi", "/games/block-defender", "/games/neon-horizon", "/games/perfect-pour",
        "/vrgames/neon-breach", "/vrgames/poltergust-manor", "/vrgames/town-square-tycoon",
        "/vrexperiences/artify-space",
    ]
    for p in extra:
        if p not in paths:
            paths.append(p)
    seen, ordered = set(), []
    for p in paths:
        if p not in seen:
            seen.add(p)
            ordered.append(p)
    return ordered


def main() -> int:
    quick = "--quick" in sys.argv
    pages = urls(quick)
    problems = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        for width, height in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": width, "height": height},
                                      service_workers="block", reduced_motion="reduce")
            page = ctx.new_page()
            page.route("**/*", lambda route: (
                route.abort() if re.search(r"googlesyndication|doubleclick|sovrn|adnxs|criteo|pollinations|pagead2|analytics", route.request.url)
                else route.continue_()
            ))
            for path in pages:
                try:
                    page.goto(BASE + path, wait_until="domcontentloaded", timeout=25000)
                    page.wait_for_timeout(350)
                    res = page.evaluate(CHECK_JS)
                except Exception as exc:  # noqa: BLE001
                    problems.append({"page": path, "width": width, "error": str(exc)[:160]})
                    continue
                found = []
                if res.get("docOverflow"):
                    found.append(f"overflow-x {res['docOverflow']}px {res.get('overflow')}")
                if res.get("headerOverlap"):
                    found.append(f"header overlap {res['headerOverlap']}")
                nav = res.get("nav") or {}
                if nav.get("missingHeader"):
                    found.append("no site header")
                if nav.get("noWayIn"):
                    found.append("no nav and no menu button")
                if nav.get("clipped", 0) > 2:
                    found.append(f"nav clipped {nav['clipped']}px")
                if nav.get("brandClip"):
                    found.append("brand outside header")
                if res.get("cover"):
                    found.append(f"fixed header covers content {res['cover']}")
                if res.get("hud"):
                    found.append(f"site bar covers HUD {res['hud']}")
                if found:
                    problems.append({"page": path, "width": width, "issues": found})
            ctx.close()
        browser.close()

    report = ROOT / "artifacts" / "header-audit.json"
    report.parent.mkdir(exist_ok=True)
    report.write_text(json.dumps(problems, indent=2), encoding="utf-8")
    print(f"pages: {len(pages)}  viewports: {len(VIEWPORTS)}  findings: {len(problems)}")
    for p in problems:
        print(f"{p['width']}px {p['page']}: {p.get('issues', p.get('error'))}")
    return 0 if not problems else 1


if __name__ == "__main__":
    sys.exit(main())
