#!/usr/bin/env python3
"""Apply the v3 chrome (mega menu header, revenue footer) and asset versions to
every public page, including generated guides and posts.

The content of a page is never touched: only the marked header/footer regions,
the stylesheet/script version query strings and the missing chrome controller.

    python3 scripts/patch_v3.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from chrome import footer_html, header_html, promo_html  # noqa: E402

CSS_V = "20270326"
JS_V = "20270326"
CHROME_V = "20270326"
ADS_INIT_V = "20270317"
CHROME = f'<script src="/assets/chrome.js?v={CHROME_V}" defer></script>'

GLOBS = ("*.html", "software/*.html", "games/*.html", "post/*.html",
         "community/*.html", "vrgames/*.html", "vrexperiences/*.html")


def replace_span(html: str, start: str, end: str, block: str) -> str:
    """Replace the first start marker to the LAST end marker (removes doubles)."""
    first = html.find(start)
    if first == -1:
        return html
    last = html.rfind(end)
    if last == -1 or last < first:
        return html
    return html[:first] + block + html[last + len(end):]


def patch(path: Path) -> bool:
    html = path.read_text(encoding="utf-8")
    before = html

    if "<!-- DIH:HEADER -->" in html:
        html = replace_span(html, "<!-- DIH:HEADER -->", "<!-- /DIH:HEADER -->", header_html())
    if "<!-- DIH:FOOTER -->" in html:
        html = replace_span(html, "<!-- DIH:FOOTER -->", "<!-- /DIH:FOOTER -->", footer_html())

    # Full-screen app pages (Digi) have no shared header marker. Add the slim
    # promo bar at the top of the page body once; immersive WebXR canvases are
    # left alone because an overlay would cover their controls.
    if ("<!-- DIH:HEADER -->" not in html and "<!-- DIH:FOOTER -->" not in html
            and "data-dih-promo" not in html and "class=\"dg-page\"" in html
            and "<body" in html):
        m = re.search(r"<body[^>]*>", html)
        if m:
            html = html[:m.end()] + "\n" + promo_html() + html[m.end():]

    html = re.sub(r"/assets/site\.css\?v=\d+", f"/assets/site.css?v={CSS_V}", html)
    html = re.sub(r"/assets/site\.js\?v=\d+", f"/assets/site.js?v={JS_V}", html)
    html = re.sub(r"/assets/chrome\.js\?v=\d+", f"/assets/chrome.js?v={CHROME_V}", html)
    html = re.sub(r"/assets/ads-init\.js\?v=\d+", f"/assets/ads-init.js?v={ADS_INIT_V}", html)

    if "/assets/chrome.js" not in html and "</body>" in html:
        html = html.replace("</body>", CHROME + "\n</body>", 1)

    if html != before:
        path.write_text(html, encoding="utf-8")
        return True
    return False


def main() -> None:
    pages: list[Path] = []
    for pattern in GLOBS:
        pages += sorted(ROOT.glob(pattern))
    seen: set[Path] = set()
    changed = 0
    for page in pages:
        if page in seen:
            continue
        seen.add(page)
        if patch(page):
            changed += 1
            print("patched", page.relative_to(ROOT))
    print(f"{changed} page(s) patched")


if __name__ == "__main__":
    main()
