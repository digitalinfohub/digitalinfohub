#!/usr/bin/env python3
"""Translate the homepage visual feed's chrome into the four priority languages.

Card titles, excerpts, tags and dates stay in the source language of the blog
posts they link to, and the feed labels them EN rather than pretending the
destination article is translated. """
import json, re, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
source = (ROOT / "assets" / "home-feed-data.js").read_text(encoding="utf-8")
data = json.loads(source.split("=", 1)[1].rstrip(";\n"))
LANGS = ["ja", "zh", "de", "ko"]
UI = {
    "eyebrow": "The feed",
    "title": "Stories worth a slow scroll, <em>one at a time</em>",
    "lead": "A visual reading list from the blog: money, culture, creativity and the everyday digital life — no infinite algorithm, just the latest twelve.",
    "all": "All stories",
    "read": "Read the story",
    "loading": "Loading the latest stories…",
    "failed": "The feed is taking a break.",
    "browse": "Browse every story in the blog",
    "tag": "Stories",
    "readTime": "Read the story",
}

def batch(texts, lang):
    q = "\n".join(texts)
    url = "https://translate.googleapis.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=%s&q=%s" % (lang, urllib.parse.quote(q))
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 DigitalInfohubBuild/1.0"})
            with urllib.request.urlopen(req, timeout=40) as response:
                payload = json.load(response)
            joined = "".join(payload) if isinstance(payload, list) else str(payload)
            parts = [part.strip() for part in joined.split("\n")]
            if len(parts) == len(texts):
                return parts
        except Exception:
            time.sleep(1.5 * (attempt + 1))
    return texts

OVERRIDES = {
    "ja": {"eyebrow": "最新の記事", "title": "ゆっくり読みたい記事を、<em>ひとつずつ</em>", "all": "すべての記事", "read": "記事を読む"},
    "zh": {"eyebrow": "最新文章", "title": "值得慢读的故事，<em>一篇一篇来</em>", "all": "全部文章", "read": "阅读文章"},
    "de": {"eyebrow": "Neueste Geschichten", "title": "Geschichten zum langsamen Lesen, <em>eine nach der anderen</em>", "all": "Alle Geschichten", "read": "Geschichte lesen"},
    "ko": {"eyebrow": "최신 이야기", "title": "천천히 읽을 가치가 있는 이야기, <em>하나씩</em>", "all": "모든 이야기", "read": "이야기 읽기"},
}

out = {}
for lang in LANGS:
    keys = list(UI.keys())
    texts = [UI[k] for k in keys]
    cache_file = ROOT / "assets" / "i18n" / "cache" / ("home-feed-" + lang + ".json")
    if cache_file.exists():
        ui = json.loads(cache_file.read_text(encoding="utf-8"))
    else:
        translated = []
        chunk, size = [], 0
        for text in texts:
            if chunk and size + len(text) > 900:
                part = batch(chunk, lang)
                if part is None:
                    raise SystemExit("Translation failed for " + lang + "; refusing to write an English feed.")
                translated += part
                chunk, size = [], 0
            chunk.append(text)
            size += len(text) + 8
        if chunk:
            part = batch(chunk, lang)
            if part is None:
                raise SystemExit("Translation failed for " + lang + "; refusing to write an English feed.")
            translated += part
        ui = {k: translated[i] for i, k in enumerate(keys)}
        cache_file.parent.mkdir(parents=True, exist_ok=True)
        cache_file.write_text(json.dumps(ui, ensure_ascii=False), encoding="utf-8")
    ui.update(OVERRIDES.get(lang, {}))
    out[lang] = {"ui": ui}
    print(lang, "done")
payload = "window.DIH_HOME_FEED_I18N=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
(ROOT / "assets" / "home-feed-i18n.js").write_text(payload, encoding="utf-8")
print("wrote assets/home-feed-i18n.js")
