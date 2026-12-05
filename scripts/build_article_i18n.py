#!/usr/bin/env python3
"""Build static article-body translations for the top guides.

English source lives in the generated guide HTML. The translation is produced
once, at build time, and shipped as one small script per page and language:
assets/i18n/<lang>/<slug>.js. The browser swaps the text nodes inside
<article class="article">, keeping every link, heading and inline emphasis
exactly where it was. Per-page files mean a guide downloads only its own
strings instead of the whole library.

Usage:
  python3 scripts/build_article_i18n.py                # every sitemap guide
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


BRAND_TOKEN = "@@DIH@@"
BRAND_VARIANTS = (
    "デジタル情報ハブ", "デジタル・インフォハブ", "デジタルインフォハブ",
    "デジタルフォハブ", "デジタル・フォハブ", "デジタル フォハブ",
    "数字信息中心", "数字信息枢纽", "数码信息中心",
    "Digitaler Infohub", "Digitaler Info-Hub",
    "디지털 인포허브", "디지털 인포 허브", "디지털 정보 허브",
    "디지털 포허브", "디지털포허브",
)


def fix_brand(value):
    if isinstance(value, str):
        text = value.replace(BRAND_TOKEN, "Digital Infohub")
        text = text.replace("디지털 인포허브(Digital Infohub)", "Digital Infohub")
        for variant in BRAND_VARIANTS:
            text = text.replace(variant, "Digital Infohub")
        # Long tokens can still be bent into the local script; anything the
        # translator wrapped in @@ is the brand, never a word to keep.
        text = re.sub(r"@@[^@]{0,60}@@", "Digital Infohub", text)
        text = text.replace("@@", "")
        return text
    if isinstance(value, list):
        return [fix_brand(v) for v in value]
    if isinstance(value, dict):
        return {k: fix_brand(v) for k, v in value.items()}
    return value


def protect_brand(value):
    return re.sub(r"Digital Infohub", BRAND_TOKEN, value, flags=re.I)


def normalize_title(value):
    """Keep the brand in English and give it the same separator as the source."""
    title = str(value or "").strip()
    title = re.sub(r"\s*\|?\s*Digital Infohub\s*$", " | Digital Infohub", title)
    return title or "Digital Infohub"


def validate(data, slug, lang):
    """Refuse to ship a bundle that would leave a sentence missing."""
    texts = data.get("texts") if isinstance(data, dict) else None
    if not isinstance(texts, dict):
        raise RuntimeError("%s/%s has no text map" % (lang, slug))
    empty = [key for key, value in texts.items() if not str(value).strip()]
    if empty:
        raise RuntimeError("%s/%s has %d empty translation(s): %s" %
                           (lang, slug, len(empty), "; ".join(empty[:3])))
    if "Digital Infohub" not in str(data.get("title", "")):
        raise RuntimeError("%s/%s title lost the brand" % (lang, slug))
    if lang in ("ja", "zh", "ko"):
        unchanged = [key for key, value in texts.items()
                     if len(key) > 40 and str(value).strip() == key.strip()
                     and not re.search(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]", str(value))]
        if unchanged:
            raise RuntimeError("%s/%s still has %d untranslated line(s): %s" %
                               (lang, slug, len(unchanged), "; ".join(unchanged[:3])))
    return data


def validate_source(data, source, slug, lang):
    """A cache is only valid while it still covers the current article."""
    expected = set(source["texts"])
    found = set(data.get("texts", {}))
    missing = sorted(expected - found)
    extra = sorted(found - expected)
    if missing or extra:
        raise RuntimeError("%s/%s does not match the current source (%d missing, %d stale)" %
                           (lang, slug, len(missing), len(extra)))
    return data


def request_translations(texts, lang):
    """One request for a whole batch, using the Chrome dictionary client.

    translate_a/single accepts only one string and starts returning 429 after a
    modest burst. clients5 takes repeated ``q`` parameters and answers with one
    translated array, so a page costs a handful of requests instead of dozens.
    """
    params = [("client", "dict-chrome-ex"), ("sl", "en"), ("tl", lang)]
    params += [("q", text) for text in texts]
    url = "https://clients5.google.com/translate_a/t?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=35) as response:
        payload = json.load(response)
    if isinstance(payload, dict):
        payload = payload.get("sentences") or payload.get("translation") or []
    if isinstance(payload, str):
        payload = [payload]
    return [item if isinstance(item, str) else str(item) for item in payload]


def translate_batch(texts, lang):
    protected = [protect_brand(t) for t in texts]
    for attempt in range(4):
        try:
            found = request_translations(protected, lang)
            if len(found) == len(texts):
                return [fix_brand(value) if str(value).strip() else original
                        for original, value in zip(texts, found)]
            break
        except Exception:
            time.sleep(2.5 * (attempt + 1))
    # Never fall back to English: a bundle that silently ships source text is
    # worse than a failed build, because the page still claims to be translated.
    raise RuntimeError("translation batch failed for %s (%d lines)" % (lang, len(texts)))


def translate_one(text, lang):
    protected = protect_brand(text)
    for attempt in range(3):
        try:
            found = request_translations([protected], lang)
            if found and str(found[0]).strip():
                return fix_brand(found[0])
        except Exception:
            time.sleep(2.0 * (attempt + 1))
    raise RuntimeError("translation failed for %s: %s" % (lang, text[:60]))


def translate_page(slug, lang):
    cache = CACHE / ("%s.%s.json" % (slug, lang))
    source = source_for(slug)
    if cache.exists():
        data = fix_brand(json.loads(cache.read_text(encoding="utf-8")))
        data["title"] = normalize_title(data.get("title"))
        validate(data, slug, lang)
        validate_source(data, source, slug, lang)
        return slug, lang, data
    mapping = {}
    texts = source["texts"]
    if not texts:
        raise RuntimeError("no translatable text found for %s; refusing to ship an empty bundle" % slug)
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
    missing = [text for text in texts if text not in mapping]
    if missing:
        raise RuntimeError("%s/%s did not translate %d source line(s)" %
                           (lang, slug, len(missing)))
    data = {
        "title": normalize_title(translate_one(source["title"], lang)),
        "description": translate_one(source["description"], lang) if source["description"] else "",
        "texts": mapping,
    }
    data = validate(fix_brand(data), slug, lang)
    validate_source(data, source, slug, lang)
    CACHE.mkdir(parents=True, exist_ok=True)
    cache.write_text(json.dumps(data, ensure_ascii=False, indent=0), encoding="utf-8")
    return slug, lang, data


def page_script(lang, slug, data):
    return ("window.DIH_I18N=window.DIH_I18N||{};"
            "window.DIH_I18N_PAGES=window.DIH_I18N_PAGES||{};"
            "(window.DIH_I18N_PAGES[%s]=window.DIH_I18N_PAGES[%s]||{})[%s]=%s;\n" % (
                json.dumps(lang), json.dumps(lang), json.dumps(slug),
                json.dumps(data, ensure_ascii=False, separators=(",", ":"))))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pages", type=int, default=35)
    parser.add_argument("--langs", nargs="*", default=LANGS)
    args = parser.parse_args()
    pages = top_pages(args.pages)
    OUT.mkdir(parents=True, exist_ok=True)
    print("pages:", ", ".join(pages))
    for lang in args.langs:
        outdir = OUT / lang
        outdir.mkdir(parents=True, exist_ok=True)
        written = []
        total = 0
        jobs = [(slug, lang) for slug in pages]
        with ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(translate_page, slug, lang) for slug, _ in jobs]
            for future in as_completed(futures):
                slug, language, data = future.result()
                payload = page_script(language, slug, data)
                (outdir / (slug + ".js")).write_text(payload, encoding="utf-8")
                written.append(slug)
                total += len(payload.encode("utf-8"))
                print("  %-4s %-32s %d strings" % (language, slug, len(data["texts"])))
        for stale in outdir.glob("*.js"):
            if stale.stem not in written:
                stale.unlink()
        print("wrote %d page bundles to assets/i18n/%s (%.0f KiB)" % (len(written), lang, total / 1024))


if __name__ == "__main__":
    main()
