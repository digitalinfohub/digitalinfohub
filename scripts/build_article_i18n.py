#!/usr/bin/env python3
"""Build static article-body translations for the top guides.

English source lives in the generated guide HTML. The translation is produced
once, at build time, and shipped as assets/i18n/<lang>.json: the browser swaps
the text nodes inside <article class="article">, keeping every link, heading and
inline emphasis exactly where it was.

Usage:
  python3 scripts/build_article_i18n.py                # first 20 sitemap pages
  python3 scripts/build_article_i18n.py --pages 3      # smoke test
  python3 scripts/build_article_i18n.py --langs ja
Cache: assets/i18n/cache/<slug>.<lang>.json (git-ignored, safe to delete).
"""
import argparse
import json
import re
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / "assets" / "i18n" / "cache"
OUT = ROOT / "assets" / "i18n"
LANGS = ["ja", "zh", "de", "ko"]
SKIP_TAGS = {"script", "style", "code", "pre", "svg", "textarea", "kbd", "samp"}
UA = "Mozilla/5.0 (compatible; DigitalInfohubBuild/1.0)"


class ArticleText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skip = 0
        self.texts = []

    def handle_starttag(self, tag, attrs):
        if tag in SKIP_TAGS:
            self.skip += 1

    def handle_endtag(self, tag):
        if tag in SKIP_TAGS and self.skip:
            self.skip -= 1

    def handle_data(self, data):
        text = data.strip()
        if not self.skip and len(text) > 2 and re.search(r"[A-Za-z]", text):
            self.texts.append(text)


def top_pages(count):
    sitemap = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    urls = re.findall(r"<loc>(.*?)</loc>", sitemap)
    pages = []
    for url in urls:
        slug = url.rstrip("/").rsplit("/", 1)[-1]
        path = ROOT / (slug + ".html")
        if path.exists():
            pages.append(slug)
        if len(pages) >= count:
            break
    return pages


def source_for(slug):
    raw = (ROOT / (slug + ".html")).read_text(encoding="utf-8")
    title = re.search(r"<title>(.*?)</title>", raw, re.S | re.I)
    desc = re.search(r'<meta\s+name="description"\s+content="([^"]*)"', raw, re.I)
    article = re.search(r'<article class="article"[\s\S]*?</article>', raw)
    parser = ArticleText()
    parser.feed(article.group(0) if article else raw)
    seen = set()
    texts = []
    for text in parser.texts:
        if text not in seen:
            seen.add(text)
            texts.append(text)
    return {
        "title": re.sub(r"\s+", " ", title.group(1)).strip() if title else slug,
        "description": desc.group(1).strip() if desc else "",
        "texts": texts,
    }


BRAND_TOKEN = "@@DIGITALINFOHUB@@"
BRAND_VARIANTS = ("デジタル情報ハブ", "数字信息中心", "Digitaler Infohub", "디지털 인포허브")


def fix_brand(value):
    if isinstance(value, str):
        text = value.replace(BRAND_TOKEN, "Digital Infohub")
        text = text.replace("디지털 인포허브(Digital Infohub)", "Digital Infohub")
        for variant in BRAND_VARIANTS:
            text = text.replace(variant, "Digital Infohub")
        return text
    if isinstance(value, list):
        return [fix_brand(v) for v in value]
    if isinstance(value, dict):
        return {k: fix_brand(v) for k, v in value.items()}
    return value


def protect_brand(value):
    return re.sub(r"Digital Infohub", BRAND_TOKEN, value, flags=re.I)


def translate_batch(texts, lang):
    texts = [protect_brand(t) for t in texts]
    q = "\n".join("[[%d]] %s" % (i, t) for i, t in enumerate(texts))
    url = ("https://translate.googleapis.com/translate_a/single?client=gtx"
           "&sl=en&tl=%s&dt=t&q=%s" % (lang, urllib.parse.quote(q)))
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = json.load(response)
            joined = "".join(part[0] for part in payload[0] if part and part[0])
            found = {}
            positions = list(re.finditer(r"\[\[(\d+)\]\]", joined))
            for index, match in enumerate(positions):
                start = match.end()
                end = positions[index + 1].start() if index + 1 < len(positions) else len(joined)
                found[int(match.group(1))] = joined[start:end].strip()
            if len(found) == len(texts):
                return [fix_brand(found[i]) for i in range(len(texts))]
            break
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    # fall back to one request per line, which preserves completeness over speed
    out = []
    for text in texts:
        out.append(translate_one(text, lang))
    return out


def translate_one(text, lang):
    text = protect_brand(text)
    url = ("https://translate.googleapis.com/translate_a/single?client=gtx"
           "&sl=en&tl=%s&dt=t&q=%s" % (lang, urllib.parse.quote(text)))
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                payload = json.load(response)
            return fix_brand("".join(part[0] for part in payload[0] if part and part[0]).strip())
        except Exception:
            time.sleep(1.2 * (attempt + 1))
    return text


def translate_page(slug, lang):
    cache = CACHE / ("%s.%s.json" % (slug, lang))
    if cache.exists():
        return slug, lang, fix_brand(json.loads(cache.read_text(encoding="utf-8")))
    source = source_for(slug)
    mapping = {}
    texts = source["texts"]
    chunk = []
    size = 0
    for text in texts:
        if chunk and size + len(text) > 1200:
            translated = translate_batch(chunk, lang)
            for original, value in zip(chunk, translated):
                mapping[original] = value
            chunk, size = [], 0
        chunk.append(text)
        size += len(text) + 8
    if chunk:
        translated = translate_batch(chunk, lang)
        for original, value in zip(chunk, translated):
            mapping[original] = value
    data = {
        "title": translate_one(source["title"], lang),
        "description": translate_one(source["description"], lang) if source["description"] else "",
        "texts": mapping,
    }
    data = fix_brand(data)
    CACHE.mkdir(parents=True, exist_ok=True)
    cache.write_text(json.dumps(data, ensure_ascii=False, indent=0), encoding="utf-8")
    return slug, lang, data


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pages", type=int, default=20)
    parser.add_argument("--langs", nargs="*", default=LANGS)
    args = parser.parse_args()
    pages = top_pages(args.pages)
    OUT.mkdir(parents=True, exist_ok=True)
    print("pages:", ", ".join(pages))
    for lang in args.langs:
        result = {"lang": lang, "source": "en", "generator": "Google Translate, build time", "pages": {}}
        jobs = [(slug, lang) for slug in pages]
        with ThreadPoolExecutor(max_workers=4) as pool:
            futures = [pool.submit(translate_page, slug, lang) for slug, _ in jobs]
            for future in as_completed(futures):
                slug, language, data = future.result()
                result["pages"][slug] = data
                print("  %-4s %-32s %d strings" % (language, slug, len(data["texts"])))
        payload = "window.DIH_I18N=window.DIH_I18N||{};window.DIH_I18N[%s]=%s;\n" % (
            json.dumps(lang), json.dumps(result, ensure_ascii=False, separators=(",", ":")))
        (OUT / (lang + ".js")).write_text(payload, encoding="utf-8")
        print("wrote assets/i18n/%s.js (%d pages)" % (lang, len(result["pages"])))


if __name__ == "__main__":
    main()
