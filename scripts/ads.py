#!/usr/bin/env python3
"""Reusable AdSense units for Digital Infohub.

One loader, one bottom partner script, and six named formats. The units load
by default. assets/ads-init.js requests non-personalized ads and pushes each
slot once, including units added later by the page scripts.

    python3 scripts/ad_revenue.py            # apply to every public page
"""
from __future__ import annotations

import re
from pathlib import Path

ADSENSE = "ca-pub-5443646750699471"
ADS_INIT_VERSION = "20270317"
SITE_JS_VERSION = "20270318"
NEWS_JS_VERSION = "20270311"
SITE_CSS_VERSION = "20270315"
HOME_CSS_VERSION = "20270315"
HOME_LANG_VERSION = "20270316"
HUB_LANG_VERSION = "20270315"
BAUVAL_SRC = "https://bauval.org/21/786faf31cebebf2392e5aaf4c1229cce"
BAUVAL_ID = "container-786faf31cebebf2392e5aaf4c1229cce"

PRECONNECT = (
    '<link rel="preconnect" href="https://pagead2.googlesyndication.com" crossorigin data-dih-preconnect>\n'
    '<link rel="preconnect" href="https://googleads.g.doubleclick.net" data-dih-preconnect>\n'
    '<link rel="dns-prefetch" href="https://tpc.googlesyndication.com" data-dih-preconnect>'
)

ADS_SETUP = (
    '<script data-dih-ads-setup>'
    'window.adsbygoogle=window.adsbygoogle||[];'
    'window.adsbygoogle.requestNonPersonalizedAds=1;'
    '</script>'
)

LOADER = (
    PRECONNECT + "\n" +
    ADS_SETUP + "\n"
    '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'
    f'?client={ADSENSE}" crossorigin="anonymous"></script>'
)

# One centred wrapper under the footer. The partner network appends its frame
# inside the container, so a styled parent keeps it on the page grid without
# horizontal overflow and without ever entering the main content column.
BOTTOM = (
    '<div class="dih-bottom-ad" data-dih-bottom-ad>\n'
    f'<script async fetchpriority="high" data-cfasync="false" src="{BAUVAL_SRC}"></script>\n'
    f'<div id="{BAUVAL_ID}"></div>\n'
    '</div>'
)

# name: (slot, ins attributes, reserved height)
FORMATS = {
    "in_article": (
        "6977708598",
        'style="display:block; text-align:center;" data-ad-layout="in-article" '
        'data-ad-format="fluid"',
        180,
    ),
    "banner": (
        "5114952266",
        'style="display:inline-block;width:300px;height:90px"',
        90,
    ),
    "multiplex": (
        "3227989677",
        'style="display:inline-block;width:600px;height:300px"',
        300,
    ),
    "display": (
        "8451723433",
        'style="display:block" data-ad-format="auto" data-full-width-responsive="true"',
        250,
    ),
    "in_feed": (
        "4566409587",
        'style="display:block" data-ad-format="fluid" data-ad-layout-key="-6t+ed+2i-1n-4w"',
        200,
    ),
    "vertical": (
        "2436979425",
        'style="display:block" data-ad-format="auto" data-full-width-responsive="true"',
        250,
    ),
}

# Utility screens carry no editorial content; offline cannot load ads. Three
# arcade cabinets own a permanently locked full-screen shell, so an in-flow
# page unit would be hidden or break their flex layout. They carry no ad code.
NO_AD_PAGES = {
    "offline.html",
    "games/block-defender.html",
    "games/perfect-pour.html",
    "games/neon-horizon.html",
}

AD_STYLE = """<style data-dih-ads>
.dih-ad-block{width:100%;max-width:970px;margin:28px auto;padding:10px 10px 8px;border:1px solid rgba(255,255,255,.09);border-radius:14px;background:rgba(255,255,255,.028);text-align:center;clear:both;box-sizing:border-box;grid-column:1/-1;flex:0 0 100%}
.dih-ad-label{display:block;font-size:10px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#8b93a7;margin:0 0 6px}
.dih-ad-frame{display:flex;justify-content:center;align-items:center;overflow:hidden;max-width:100%;min-height:90px}
.dih-ad-frame ins{max-width:100%}
.dih-ad-frame ins.adsbygoogle{width:100%}
.dih-ad-block[data-dih-ad="in_article"] .dih-ad-frame{min-height:180px}
.dih-ad-block[data-dih-ad="display"] .dih-ad-frame,.dih-ad-block[data-dih-ad="vertical"] .dih-ad-frame{min-height:250px}
.dih-ad-block[data-dih-ad="in_feed"] .dih-ad-frame{min-height:200px}
.dih-ad-block[data-dih-ad="banner"] .dih-ad-frame{min-height:90px}
.dih-ad-block[data-dih-ad="multiplex"] .dih-ad-frame{min-height:300px}
/* Only a filled slot stays in flow. Unfilled, unfill-optimized and other
   non-filled slots collapse instead of leaving an empty advert box. This
   covers in-flow blocks, the VR menu ad card and Google's auto-placed
   fallbacks. A fixed anchor at the top edge over the sticky header is hidden
   by ads-init.js. */
.dih-ad-block:has(ins.adsbygoogle[data-ad-status]:not([data-ad-status="filled"])),[data-dih-ad-host]:has(ins.adsbygoogle[data-ad-status]:not([data-ad-status="filled"])),.google-auto-placed:has(ins.adsbygoogle[data-ad-status]:not([data-ad-status="filled"])),.dih-ad-block.is-ad-empty,[data-dih-ad-host].is-ad-empty,.google-auto-placed.is-ad-empty{display:none}
.dih-top-anchor-hidden{display:none!important}
html[data-theme="light"] .dih-ad-block{border-color:rgba(12,18,34,.09);background:rgba(12,18,34,.025)}
html[data-theme="light"] .dih-ad-label{color:#7a8397}
.dih-ad-gap{height:130px}
.dih-ad-gap.is-ad-empty{display:none}
.dih-bottom-ad{max-width:1200px;margin:16px auto;padding:0 16px;text-align:center;overflow-x:clip}
.dih-bottom-ad #container-786faf31cebebf2392e5aaf4c1229cce{max-width:100%;margin:0 auto;overflow-x:clip}
.dih-bottom-ad #container-786faf31cebebf2392e5aaf4c1229cce:empty{display:none}
@media(max-width:640px){.dih-ad-block[data-dih-ad="multiplex"]{max-width:100%}.dih-ad-block[data-dih-ad="multiplex"] .dih-ad-frame ins{max-width:100%!important}.dih-ad-block{margin:22px auto;padding:8px}}
</style>"""


def unit(kind: str) -> str:
    slot, ins_attrs, _ = FORMATS[kind]
    return (
        f"<!-- DIH:AD:{kind} -->\n"
        f'<aside class="dih-ad-block" data-dih-ad="{kind}" aria-label="Advertisement">\n'
        f'  <span class="dih-ad-label">ADVERTISEMENT</span>\n'
        f'  <div class="dih-ad-frame">\n'
        f'    <ins class="adsbygoogle" {ins_attrs} data-ad-client="{ADSENSE}" '
        f'data-ad-slot="{slot}"></ins>\n'
        f"  </div>\n"
        f"</aside>\n"
        f"<!-- /DIH:AD:{kind} -->"
    )


def unit_inner(kind: str) -> str:
    slot, ins_attrs, _ = FORMATS[kind]
    return (
        f"<!-- DIH:AD:{kind} -->\n"
        f'<div class="dih-ad-frame">\n'
        f'<ins class="adsbygoogle" {ins_attrs} data-ad-client="{ADSENSE}" '
        f'data-ad-slot="{slot}"></ins>\n'
        f"</div>\n"
        f"<!-- /DIH:AD:{kind} -->"
    )


def _vr_placeholder(html: str, kind: str) -> str:
    """Put the unit inside a VR game's existing menu ad card."""
    pattern = re.compile(
        r'(<div[^>]*aria-label="Advertisement"[^>]*>\s*<(?:div|span)[^>]*>[^<]*</(?:div|span)>)',
        re.S,
    )
    if pattern.search(html):
        def mark_host(match: re.Match) -> str:
            block = match.group(1)
            opening = block.split(">", 1)[0]
            if "data-dih-ad-host" not in opening:
                block = block.replace("<div", "<div data-dih-ad-host", 1)
            return block + "\n" + unit_inner(kind)

        html = pattern.sub(mark_host, html, count=1)
        html = re.sub(
            r'(aria-label="Advertisement"[^>]*>\s*<(?:div|span)[^>]*>)\s*Advertisement\s*(</(?:div|span)>)',
            r"\1Advertisements\2",
            html,
            count=1,
        )
        return html
    return html


def strip_ads(html: str) -> str:
    """Remove every earlier ad block, including the legacy wrappers."""
    html = re.sub(r"<!-- DIH:AD:[a-z_]+ -->.*?<!-- /DIH:AD:[a-z_]+ -->\n?", "", html, flags=re.S)
    html = re.sub(r'<aside class="dih-ad-slot".*?</aside>\n?', "", html, flags=re.S)
    html = re.sub(r'<div class="ad-box-inline".*?</div>\s*</div>\n?', "", html, flags=re.S)
    html = re.sub(r'<div class="ad-container".*?</div>\n?', "", html, flags=re.S)
    html = re.sub(r'<div class="ad-box".*?</div>\n?', "", html, flags=re.S)
    html = re.sub(r'<div[^>]*class="[^"]*\bhub-ad\b[^"]*"[^>]*>\s*</div>\n?', "", html)
    html = re.sub(r'<div class="dih-ad-gap"[^>]*></div>\n?', "", html)
    html = re.sub(r'<ins class="adsbygoogle.*?</ins>\n?', "", html, flags=re.S)
    html = re.sub(r"<script>\s*\(adsbygoogle = window\.adsbygoogle.*?</script>\n?", "", html, flags=re.S)
    html = re.sub(r"<script>\s*if \(window\.dihAdsAllowed\).*?</script>\n?", "", html, flags=re.S)
    html = re.sub(r"<script>\s*if\(window\.dihAdsAllowed\).*?</script>\n?", "", html, flags=re.S)
    return html


def strip_ad_code(html: str) -> str:
    """Remove all ad code from a screen that must not carry ads."""
    html = strip_ads(html)
    html = re.sub(r'<link[^>]*data-dih-preconnect[^>]*>\n?', "", html)
    html = re.sub(r'<script data-dih-ads-setup>.*?</script>\n?', "", html, flags=re.S)
    html = re.sub(r'<script[^>]*src="https://pagead2\.googlesyndication\.com[^"]*"[^>]*></script>\n?', "", html)
    html = re.sub(r'<script[^>]*src="https://bauval\.org/[^"]*"[^>]*></script>\n?', "", html)
    html = re.sub(rf'<div id="{BAUVAL_ID}"></div>\n?', "", html)
    html = re.sub(r'<div class="dih-bottom-ad"[^>]*>\s*</div>\n?', "", html)
    html = re.sub(r"<style data-dih-ads>.*?</style>\n?", "", html, flags=re.S)
    # Old standalone-cabinet start/end-screen ad scaffolding (build_new_games.py).
    html = re.sub(r'<style id="dih-ad-style">.*?</style>\n?', "", html, flags=re.S)
    html = re.sub(r'<div class="dih-ad[^"]*"[^>]*id="dihStartAd"[^>]*>.*?</div>\n?', "", html, flags=re.S)
    html = re.sub(r'<div class="dih-end-ad"[^>]*></div>\n?', "", html)
    html = re.sub(r'<script>\s*window\.dihEndScreen = function.*?</script>\n?', "", html, flags=re.S)
    html = re.sub(r'\s*dihEndScreen\([^)]*\);', "", html)
    html = re.sub(r'<script[^>]*src="/assets/(?:consent|ads-init)\.js[^"]*"[^>]*></script>\n?', "", html)
    html = re.sub(r'\s*<a href="#" data-dih-consent-open>Cookie settings</a>', "", html)
    return html


def ensure_asset_versions(html: str) -> str:
    """Bust shared script and style caches when their behaviour changes."""
    html = re.sub(r'/assets/site\.js\?v=\d+', f'/assets/site.js?v={SITE_JS_VERSION}', html)
    html = re.sub(r'/assets/news\.js\?v=\d+', f'/assets/news.js?v={NEWS_JS_VERSION}', html)
    html = re.sub(r'/assets/site\.css\?v=\d+', f'/assets/site.css?v={SITE_CSS_VERSION}', html)
    html = re.sub(r'/assets/home\.css\?v=\d+', f'/assets/home.css?v={HOME_CSS_VERSION}', html)
    html = re.sub(r'/assets/home-lang\.js\?v=\d+', f'/assets/home-lang.js?v={HOME_LANG_VERSION}', html)
    return re.sub(r'/assets/hub-lang\.js\?v=\d+', f'/assets/hub-lang.js?v={HUB_LANG_VERSION}', html)


def ensure_head(html: str) -> str:
    html = re.sub(r'<link[^>]*data-dih-preconnect[^>]*>\n?', "", html)
    html = re.sub(r'<script data-dih-ads-setup>.*?</script>\n?', "", html, flags=re.S)
    html = re.sub(
        r'<script[^>]*src="https://pagead2\.googlesyndication\.com/pagead/js/adsbygoogle\.js[^"]*"[^>]*></script>\n?',
        "",
        html,
    )
    html = re.sub(r"<style data-dih-ads>.*?</style>\n?", "", html, flags=re.S)
    head = LOADER + "\n" + AD_STYLE + "\n"
    if "</head>" in html:
        return html.replace("</head>", head + "</head>", 1)
    return head + html



def _last_body(html: str) -> int | None:
    """Index of the real closing body tag.

    The first </body> in a tool page can sit inside a code-template string.
    Using the last one keeps injected markup out of script blocks.
    """
    m = None
    for m in re.finditer(r"</body>\s*(?:</html>)?\s*$", html):
        pass
    return m.start() if m else None


def ensure_bottom(html: str, rel: Path) -> str:
    html = re.sub(r'<script[^>]*src="https://bauval\.org/[^"]*"[^>]*></script>\n?', "", html)
    html = re.sub(rf'<div id="{BAUVAL_ID}"></div>\n?', "", html)
    html = re.sub(r'<div class="dih-bottom-ad"[^>]*>\s*</div>\n?', "", html)
    # Every page, including games and VR scenes, keeps the partner unit below
    # the footer. It sits in normal flow after </footer>, so it cannot cover a
    # canvas or a chat composer.
    end = _last_body(html)
    if end is not None:
        return html[:end] + BOTTOM + "\n" + html[end:]
    return html + "\n" + BOTTOM


def ensure_ads_init(html: str) -> str:
    """Load the ad starter once, after every unit exists."""
    html = re.sub(
        r'<script[^>]*src="/assets/(?:consent|ads-init)\.js[^"]*"[^>]*></script>\n?',
        "",
        html,
    )
    html = re.sub(r'\s*<a href="#" data-dih-consent-open>Cookie settings</a>', "", html)
    init = f'<script src="/assets/ads-init.js?v={ADS_INIT_VERSION}" defer></script>'
    end = _last_body(html)
    if end is not None:
        return html[:end] + init + "\n" + html[end:]
    return html + "\n" + init


def _before(html: str, markers: tuple[str, ...], block: str) -> str | None:
    for marker in markers:
        idx = html.find(marker)
        if idx != -1:
            return html[:idx] + block + "\n" + html[idx:]
    return None


def _after(html: str, marker: str, block: str) -> str | None:
    idx = html.find(marker)
    if idx == -1:
        return None
    cut = idx + len(marker)
    return html[:cut] + "\n" + block + html[cut:]


def _is_root_tool(rel: Path) -> bool:
    return rel.name.startswith("tool-") or rel.name in {"pomodoro.html", "expense-tracker.html"}


def _insert(html: str, kind: str, markers: tuple[str, ...]) -> str:
    placed = _before(html, markers, unit(kind))
    if placed is not None:
        return placed
    if "</main>" in html:
        idx = html.rfind("</main>")
        return html[:idx] + unit(kind) + "\n" + html[idx:]
    if "</body>" in html:
        idx = html.rfind("</body>")
        return html[:idx] + unit(kind) + "\n" + html[idx:]
    return html


def _into_empty_container(html: str, open_pattern: str, kind: str) -> str | None:
    pattern = re.compile(open_pattern + r"\s*</div>", re.S)
    if pattern.search(html):
        return pattern.sub(lambda m: m.group(1) + "\n" + unit(kind) + "\n</div>", html, count=1)
    return None


def _grid_infeed(html: str, container: str, card_open: str, card_close: str, count: int, kind: str) -> str:
    """Place an in-feed unit inside a static card grid after N cards."""
    start = html.find(container)
    if start == -1:
        return html
    pos = start
    for _ in range(count):
        opened = html.find(card_open, pos)
        if opened == -1:
            return html
        closed = html.find(card_close, opened)
        if closed == -1:
            return html
        pos = closed + len(card_close)
    return html[:pos] + "\n" + unit(kind) + html[pos:]


def _in_article(html: str) -> str:
    art = html.find("<article")
    if art == -1:
        return html
    end = html.find("</article>", art)
    chunk = html[art:end if end != -1 else len(html)]
    h2s = [m.start() for m in re.finditer(r"<h2\b", chunk)]
    if len(h2s) >= 2:
        pos = art + h2s[1]
        return html[:pos] + unit("in_article") + "\n" + html[pos:]
    if end != -1:
        return html[:end] + unit("in_article") + "\n" + html[end:]
    return html


def plan(rel: Path) -> list[str]:
    parts = rel.parts
    name = rel.name
    if name == "index.html":
        return ["display"]
    if parts[0] == "post":
        return ["in_article", "display"]
    if name in {"software.html", "blog.html"}:
        return ["in_feed", "display"]
    if name in {"news.html", "techproducts.html", "techtopics.html", "games.html"}:
        return ["in_feed"]
    if parts[0] == "software":
        return ["display"]
    if parts[0] == "games":
        return ["display"]
    if name == "vr.html":
        return ["display"]
    if parts[0] == "community":
        return ["display"]
    if name == "neon-gallery.html":
        return ["banner"]
    if parts[0] in ("vrgames", "vrexperiences"):
        return ["display"]
    if name in {"digi.html", "terminal.html"}:
        return ["display"]
    if _is_root_tool(rel):
        return ["display"]
    if name in {
        "privacy-policy.html", "terms.html", "contact.html", "404.html", "about.html",
        "advertise.html", "services.html", "subscribe.html", "quiz.html", "settings.html",
        "app.html", "extension.html", "offline.html", "shop.html",
    }:
        return ["display"]
    return ["in_article", "display"]


def inject(html: str, rel: Path) -> str:
    if rel.as_posix() in NO_AD_PAGES:
        return strip_ad_code(ensure_asset_versions(html))
    html = strip_ads(html)
    html = ensure_asset_versions(html)
    html = ensure_head(html)
    html = ensure_bottom(html, rel)
    html = ensure_ads_init(html)

    kinds = plan(rel)
    if "in_article" in kinds:
        html = _in_article(html)
    if "in_feed" in kinds:
        # Static listings get the unit among the cards. Blog, software and news
        # move it at render time because their grids are built by scripts.
        if rel.name == "games.html":
            html = _grid_infeed(html, '<div class="cabs">', '<a class="cab"', "</a>", 3, "in_feed")
        elif rel.name == "techproducts.html":
            html = _grid_infeed(html, '<div class="product-grid" id="productGrid">', '<article class="product-card"', "</article>", 3, "in_feed")
        elif rel.name == "techtopics.html":
            html = _grid_infeed(html, '<div class="topics-grid" role="list">', '<a class="topic-card"', "</a>", 3, "in_feed")
        elif rel.name == "blog.html":
            html = _into_empty_container(html, r'(<div class="folder-container" id="folderContainer">)', "in_feed") or _insert(html, "in_feed", ('</main>',))
        elif rel.name == "software.html":
            html = _into_empty_container(html, r'(<div class="apps-grid" id="appsGrid" role="list">)', "in_feed") or _insert(html, "in_feed", ('</main>',))
        else:
            html = _insert(html, "in_feed", ('<!-- DIH:GALLERY -->', '<section class="dih-gallery"', "<!-- DIH:EXPLORE -->", "</main>"))
    if "display" in kinds:
        # Digi is a full-height chat. Its display unit goes after </main>, in
        # normal page flow below the conversation, so it can never enter the
        # message column or press on the composer.
        if rel.name == "digi.html":
            # The composer is a sibling after </main> on this page, so the unit
            # goes after the whole chat stage and before the partner block.
            marker = '<div class="dih-bottom-ad"'
            if marker in html:
                html = html.replace(marker, unit("display") + "\n" + marker, 1)
            else:
                html = html.replace("</body>", unit("display") + "\n</body>", 1)
        # The lounge keeps its ad above the chat shell, inside the page flow,
        # so it is visible without covering a message or the composer.
        elif rel.as_posix() == "community/chat.html":
            html = html.replace('<div class="chat-shell">',
                                unit("display") + "\n<div class=\"chat-shell\">", 1)
        # Keep the display unit away from the in-feed unit when both are used.
        elif rel.parts and rel.parts[0] == "vrgames":
            html = _vr_placeholder(html, "display")
        elif rel.name == "artify-space.html":
            html = _insert(html, "display", ('<!-- DIH:ARTIFY-AD -->', "</main>"))
        elif rel.name == "index.html":
            placed_any = False
            home_slots = (
                ('<section id="homeLive"', "display", ""),
                ('<section id="homeWorld"', "vertical", ""),
                ('<section id="homeFeed"', "in_feed", ' data-dih-ad-zone="home-feed"'),
            )
            for marker, kind, extra in home_slots:
                block = unit(kind)
                if extra:
                    block = block.replace(f'data-dih-ad="{kind}"', f'data-dih-ad="{kind}"{extra}', 1)
                placed = _before(html, (marker,), block)
                if placed is not None:
                    html = placed
                    placed_any = True
            if not placed_any:
                html = _insert(html, "display", ("</main>",))
        elif rel.name == "coincompass.html":
            placed = _before(html, ("<main",), unit("display"))
            html = placed if placed is not None else _insert(html, "display", ("</main>",))
        elif rel.parts and rel.parts[0] == "games":
            placed = _before(html, ('<div class="hub-grid"',), unit("display"))
            html = placed if placed is not None else _insert(html, "display", ('<!-- DIH:GALLERY -->', '<section class="dih-gallery"', "<!-- DIH:EXPLORE -->", "</main>"))
        elif rel.name == "software.html":
            m = re.search(r'<div class="section-head"[^>]*>\s*<div>\s*<div class="eyebrow">AI Assistants</div>', html)
            if m:
                html = html[:m.start()] + unit("display") + "\n" + html[m.start():]
            else:
                html = _insert(html, "display", ('<!-- DIH:GALLERY -->', '<section class="dih-gallery"', "</main>"))
        elif rel.name == "blog.html":
            placed = _before(html, ('<div class="lifestyle-shelves"',), unit("display"))
            html = placed if placed is not None else _insert(html, "display", ('<!-- DIH:GALLERY -->', '<section class="dih-gallery"', "</main>"))
        elif rel.parts and rel.parts[0] == "software":
            # Tool first: keep the unit and its signal card after the tool, before
            # the gallery/explore shelf. A display unit above <main> pushed the
            # heading and controls below the first mobile screen.
            html = _insert(html, "display", ("<!-- DIH:GALLERY -->", '<section class="dih-gallery"', "<!-- DIH:EXPLORE -->", '<section class="dih-explore"', "</main>"))
        elif _is_root_tool(rel):
            # Same rule for the legacy root tool pages: the unit follows the
            # tool instead of sitting between the header and the h1.
            html = _insert(html, "display", ("<!-- DIH:GALLERY -->", '<section class="dih-gallery"', "<!-- DIH:EXPLORE -->", '<section class="dih-explore"', "</main>"))
        elif rel.name == "quiz.html":
            placed = _before(html, ("<main",), unit("display"))
            html = placed if placed is not None else _insert(html, "display", ("</main>",))
        elif "in_feed" in kinds:
            html = _insert(html, "display", ("<!-- DIH:EXPLORE -->", '<section class="dih-explore"', "</main>"))
        else:
            html = _insert(html, "display", ('<!-- DIH:GALLERY -->', '<section class="dih-gallery"', "<!-- DIH:EXPLORE -->", "</main>"))
    if "vertical" in kinds:
        html = _insert(html, "vertical", ("<!-- DIH:EXPLORE -->", '<section class="dih-explore"', "</main>"))
    if "multiplex" in kinds:
        html = _insert(html, "multiplex", ("<!-- DIH:FOOTER -->", '<footer class="dih-footer"', "</main>"))
    if "banner" in kinds:
        if rel.name == "neon-gallery.html":
            html = _insert(html, "banner", ('<!-- DIH:NG-AD -->', "</main>"))
        else:
            html = _insert(html, "banner", ("<!-- DIH:FOOTER -->", '<footer class="dih-footer"', "</main>"))
    return html
