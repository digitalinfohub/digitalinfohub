#!/usr/bin/env python3
"""Static audit: SEO/chrome coverage, duplicate chrome, internal link targets.

Pages that deliberately use their own shell are still checked for SEO basics:
  * _arcade/* and scripts/* are partials, not public pages.
  * vrgames/*, vrexperiences/* and digi.html are full-screen apps with their own HUD.
  * index.html owns its custom homepage layout and has no explore shelf.
  * 404.html is noindex and must stay out of the sitemap.
"""
import re
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://digitalinfohub.net"
issues = []
SKIP_DIRS = {"freebuff-sites-build", "sites-build", ".wrangler", "scripts", "_arcade"}
pages = sorted(
    p for p in ROOT.rglob("*.html")
    if not (SKIP_DIRS & set(p.parts))
)
STANDALONE = {"digi.html", "index.html"}
STANDALONE_DIRS = {"vrgames", "vrexperiences"}
NOINDEX = {"404.html"}
seen_titles = {}
seen_descs = {}


def rel_url(rel: str) -> str:
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("index.html")]
    return "/" + rel[:-5]


for p in pages:
    rel = p.relative_to(ROOT).as_posix()
    h = p.read_text(encoding="utf-8", errors="ignore")
    own_shell = rel in STANDALONE or rel.split("/")[0] in STANDALONE_DIRS
    checks = {
        "title": bool(re.search(r"<title>[^<]+</title>", h)),
        "description": bool(re.search(r'<meta\s+name="description"[^>]*content="[^"]+"', h)),
        "canonical": bool(re.search(r'<link\s+rel="canonical"', h)),
        "og:image": bool(re.search(r'property="og:image"', h)),
        "favicon": True,
    }
    if not own_shell:
        checks.update({
            "favicon": "assets/favicon-32.png" in h,
            "site.css": "/assets/site.css" in h,
            "header": 'class="dih-header"' in h,
            "footer": 'class="dih-footer"' in h,
            "explore": 'class="dih-explore"' in h,
            "site.js": "/assets/site.js" in h,
            "data-dih": "data-dih" in h[:600],
        })
    else:
        checks["favicon"] = ("favicon" in h or "rel=\"icon\"" in h)
    for name, ok in checks.items():
        if not ok:
            issues.append(f"{rel}: missing {name}")
    tm = re.search(r"<title>([^<]+)</title>", h)
    if tm:
        title_norm = re.sub(r"\s+", " ", tm.group(1)).strip().lower()
        if title_norm in seen_titles:
            issues.append(f"{rel}: duplicate title with {seen_titles[title_norm]}")
        else:
            seen_titles[title_norm] = rel
    dm = re.search(r'<meta\s+name="description"[^>]*content="([^"]+)"', h, re.I)
    if dm:
        desc_norm = re.sub(r"\s+", " ", dm.group(1)).strip().lower()
        if desc_norm in seen_descs:
            issues.append(f"{rel}: duplicate description with {seen_descs[desc_norm]}")
        else:
            seen_descs[desc_norm] = rel
    if not re.search(r"<h1[\s>]", h, re.I):
        issues.append(f"{rel}: missing h1")
    if h.count('class="dih-header"') > 1:
        issues.append(f"{rel}: duplicate header")
    header_m = re.search(r'<header class="dih-header">.*?</header>', h, re.S)
    if header_m:
        if 'adsbygoogle' in header_m.group(0):
            issues.append(f"{rel}: ad code inside site header")
        if '<ins class="adsbygoogle"' in h[:header_m.start()]:
            issues.append(f"{rel}: ad unit before site header")
    if 'data-dih-ads' in h and '.dih-top-anchor-hidden' not in h:
        issues.append(f"{rel}: ad style missing top-anchor guard")
    adsense_loader = 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'
    if adsense_loader in h:
        loader_at = h.find(adsense_loader)
        setup_m = re.search(r'<script data-dih-ads-setup>(.*?)</script>', h[:loader_at], re.S)
        if not setup_m:
            issues.append(f"{rel}: AdSense loader missing setup before it")
        else:
            setup = setup_m.group(1)
            if 'requestNonPersonalizedAds=1' not in setup:
                issues.append(f"{rel}: AdSense setup missing non-personalised request")
            compact = setup.replace(" ", "")
            if ('controlledMessagingFunction' not in setup
                    or 'MessageTypeEnum.OFFERWALL' not in setup
                    or 'proceed(false' not in compact):
                issues.append(f"{rel}: AdSense setup missing Offerwall suppression")
    elif 'data-dih-ads-setup' in h:
        issues.append(f"{rel}: ad setup without AdSense loader")
    for tag in re.findall(r'<a\b[^>]*\btarget="_blank"[^>]*>', h, re.I):
        if not re.search(r'\brel="[^"]*\bnoopener\b', tag, re.I):
            issues.append(f"{rel}: target=_blank link missing rel=noopener")
            break
    if any(re.search(r'\bclass="[^"]*\btag\b', tag, re.I)
           for tag in re.findall(r'<a\b[^>]*\bhref="#"[^>]*>', h, re.I)):
        issues.append(f"{rel}: placeholder tag link href=#")
    if h.count('class="dih-footer"') > 1:
        issues.append(f"{rel}: duplicate footer")
    ids = re.findall(r'\sid="([^"]+)"', h)
    dup_ids = sorted({i for i in ids if ids.count(i) > 1})
    if dup_ids:
        issues.append(f"{rel}: duplicate id(s) {', '.join(dup_ids[:5])}")
    names = set(re.findall(r'\sname="([^"]+)"', h))
    for frag in sorted(set(re.findall(r'href="#([^"]+)"', h))):
        if frag and frag not in ids and frag not in names:
            issues.append(f"{rel}: dead same-page anchor #{frag}")
    og = re.search(r'<meta property="og:image" content="([^"]+)"', h)
    if og:
        og_url = og.group(1)
        local_og = og_url.split("digitalinfohub.net/", 1)[-1] if "digitalinfohub.net/" in og_url else og_url.lstrip("/")
        if local_og.startswith("assets/") and not (ROOT / local_og).exists():
            issues.append(f"{rel}: og:image file missing ({local_og})")
    if 'rel="canonical"' in h:
        m = re.search(r'<link rel="canonical" href="([^"]+)"', h)
        want = SITE + rel_url(rel)
        if m and m.group(1).rstrip("/") != want.rstrip("/"):
            issues.append(f"{rel}: canonical {m.group(1)} != {want}")

# internal link targets
for p in pages:
    h = p.read_text(encoding="utf-8", errors="ignore")
    for href in set(re.findall(r'href="(/[^"#?]*)', h)):
        if href.startswith("/assets") or href.startswith("/sitemap") or href == "/":
            continue
        target = ROOT / href.lstrip("/")
        if target.suffix == "":
            candidates = [target.with_suffix(".html"), target / "index.html"]
        else:
            candidates = [target]
        if not any(c.exists() for c in candidates):
            issues.append(f"{p.relative_to(ROOT)}: dead internal link {href}")

# sitemap coverage
sm = (ROOT / "sitemap.xml").read_text() if (ROOT / "sitemap.xml").exists() else ""
in_sitemap = {loc.rstrip("/") for loc in re.findall(r"<loc>" + re.escape(SITE) + r"(/[^<]*)</loc>", sm)}
for p in pages:
    rel = p.relative_to(ROOT).as_posix()
    if rel in NOINDEX:
        continue
    url = rel_url(rel).rstrip("/")
    if url not in in_sitemap:
        issues.append(f"sitemap: missing {rel_url(rel)}")

# sticky header guard: overflow-x hidden on html/body turns it into a scroll
# container and stops position:sticky from sticking.
site_css = (ROOT / "assets" / "site.css").read_text(encoding="utf-8", errors="ignore")
if re.search(r"html\[data-dih\]\s*\{[^}]*overflow-x\s*:\s*hidden", site_css, re.S) or re.search(r"html\[data-dih\]\s+body\s*\{[^}]*overflow-x\s*:\s*hidden", site_css, re.S):
    issues.append("assets/site.css: overflow-x hidden on html/body breaks the sticky header")
for p in pages:
    h = p.read_text(encoding="utf-8", errors="ignore")
    if re.search(r"(?:^|[}\n])\s*(?:html(?:\[[^\]]*\])?\s+)?body\s*\{[^}]*overflow-x\s*:\s*hidden", h):
        issues.append(f"{p.relative_to(ROOT)}: overflow-x hidden on body breaks the sticky header")
index_html = (ROOT / "index.html").read_text(encoding="utf-8", errors="ignore")
if 'class="hero-search-trigger"' not in index_html:
    issues.append("index.html: hero search bar missing from static HTML")
catalog_js = (ROOT / "assets" / "catalog.js").read_text(encoding="utf-8", errors="ignore") if (ROOT / "assets" / "catalog.js").exists() else ""
cat_title = re.search(r'\{path:"/",title:"([^"]*)"', catalog_js)
idx_title = re.search(r"<title>([^<]+)</title>", index_html)
if cat_title and idx_title and unescape(cat_title.group(1)) != unescape(idx_title.group(1)):
    issues.append("assets/catalog.js: homepage record is stale (rebuild catalog after build_site_data)")

print(f"pages={len(pages)} issues={len(issues)}")
for i in issues:
    print(" -", i)
raise SystemExit(1 if issues else 0)
