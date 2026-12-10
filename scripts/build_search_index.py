#!/usr/bin/env python3
"""Build assets/search-index.json from the public HTML pages.

The search overlay and /search page fetch this file. Run it after apply_site.py
and the topic/post builders so new pages and articles appear in search.
"""
import json
import re
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "search-index.json"

PRIORITY = {
    "": 0, "software": 1, "techtopics": 2, "blog": 3, "techproducts": 4,
    "games": 5, "vr": 6, "news": 7, "quiz": 8, "coincompass": 9,
}


def clean(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text or "")
    return re.sub(r"\s+", " ", unescape(text)).strip()


def first(html: str, tag: str) -> str:
    match = re.search(rf"<{tag}[^>]*>(.*?)</{tag}>", html, re.I | re.S)
    return clean(match.group(1)) if match else ""


def page_url(path: Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    if rel == "index.html":
        return "/"
    return "/" + rel[:-5]


def section(path: Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    stem = path.stem
    if rel == "index.html":
        return "Home"
    if rel.startswith("software/"):
        return "Software"
    if rel.startswith("post/"):
        return "Blog"
    if stem in {"software"}:
        return "Software"
    if stem in {"techtopics"} or stem in TOPIC_STEMS:
        return "Tech Guides"
    if stem in {"games", "signal-shift"}:
        return "Games"
    if stem in {"vr", "virtualreality", "augmentedreality"}:
        return "VR"
    if stem in {"blog"}:
        return "Blog"
    if stem in {"techproducts"}:
        return "Tech Products"
    if stem in {"news"}:
        return "News"
    if stem in {"quiz"}:
        return "Quiz"
    if stem in {"coincompass"}:
        return "Markets"
    if stem in {"subscribe", "community", "contact", "about", "services", "advertise"}:
        return "Community"
    return "Information"


def main() -> None:
    pages = []
    for path in sorted(ROOT.glob("*.html")):
        if path.name in {"404.html"}:
            continue
        pages.append(path)
    for folder in ("software", "post"):
        pages.extend(sorted((ROOT / folder).glob("*.html")))

    records = []
    seen = set()
    for path in pages:
        url = page_url(path)
        if url in seen:
            continue
        seen.add(url)
        html = path.read_text(encoding="utf-8", errors="ignore")
        title = first(html, "h1") or first(html, "title")
        if path.parent.name == "software":
            title = first(html, "title") or title
        title = re.sub(r"\s*[|—]\s*Digital Infohub.*$", "", title).strip()
        title = {
            "/software": "Free browser tools and software",
            "/techtopics": "Tech guides and explainers",
            "/blog": "Tech blog and analysis",
            "/games": "Pixel Palace browser games",
            "/vr": "VR and WebXR hub",
            "/techproducts": "Tech product buying guides",
        }.get(url, title)
        if not title:
            title = path.stem.replace("-", " ").title()
        desc = ""
        match = re.search(r'<meta\s+name="description"[^>]*content="([^"]*)"', html, re.I)
        if match:
            desc = clean(match.group(1))
        keywords = ""
        match = re.search(r'<meta\s+name="keywords"[^>]*content="([^"]*)"', html, re.I)
        if match:
            keywords = clean(match.group(1))
        if not desc:
            desc = f"{title} on Digital Infohub."
        records.append({
            "title": title,
            "url": url,
            "description": desc,
            "section": section(path),
            "keywords": keywords,
        })

    def order(item):
        slug = item["url"].strip("/")
        return (PRIORITY.get(slug, 50), slug.count("/"), item["title"].lower())

    records.sort(key=order)
    OUT.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"built {OUT.relative_to(ROOT)} ({len(records)} records)")


# Loaded lazily so the script stays usable before topic data exists.
try:
    from build_topics import TOPICS
    TOPIC_STEMS = set(TOPICS)
except Exception:
    TOPIC_STEMS = set()

if __name__ == "__main__":
    main()
