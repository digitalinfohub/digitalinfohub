#!/usr/bin/env python3
"""Usage: python3 scripts/build_post.py <slug> | --all"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from apply_site import process as apply_site_process  # noqa: E402
from ad_revenue import UNIT as AD_UNIT  # noqa: E402
from images import share_url, POST_IMAGES  # noqa: E402
TEMPLATE = ROOT / "scripts" / "template.html"
POSTS_DIR = ROOT / "_posts"
OUT_DIR = ROOT / "post"
LANGS = ["en", "ja", "zh"]
SUFFIX = {"en": "", "ja": "-ja", "zh": "-zh"}
SRC_HEAD = {"en": "Sources", "ja": "情報源", "zh": "参考来源"}

def body_html(body, lang):
    return re.sub(r"\[\[(\d+)\]\]",
                  lambda m: f'<a href="#src-{m.group(1)}{SUFFIX[lang]}" class="ref">[{m.group(1)}]</a>',
                  body)

def with_inline_ad(body):
    """One unit between the first two sections of the English article.

    It lives in the generator, not in post/*.html, so rebuilding a post keeps
    the placement instead of dropping it.
    """
    heads = [m.start() for m in re.finditer(r"<h2\b", body)]
    if len(heads) >= 2:
        pos = heads[1]
        return body[:pos] + AD_UNIT + "\n" + body[pos:]
    return body + "\n" + AD_UNIT


def sources_html(sources, lang):
    heading = {"en": "Sources", "ja": "情報源", "zh": "参考来源"}[lang]
    out = [f'      <h2 id="sources{SUFFIX[lang]}">{heading}</h2>',
           '      <ol class="src-list">']
    for i, s in enumerate(sources, 1):
        out.append(f'          <li id="src-{i}{SUFFIX[lang]}">\n'
                   f'            <span class="src-title">{s["title"]}</span>\n'
                   f'            <a class="src-url" href="{s["url"]}" target="_blank" rel="noopener noreferrer">{s["display"]}</a>\n'
                   f'          </li>')
    out.append('      </ol>')
    return "\n".join(out)

def build(slug):
    data = json.loads((POSTS_DIR / f"{slug}.json").read_text(encoding="utf-8"))
    html = TEMPLATE.read_text(encoding="utf-8")
    reps = {
        "{{TITLE_TAG}}": data["title"]["en"],
        "{{META_DESC}}": data["meta_description"],
        "{{OG_DESC}}": data["og_description"],
        "{{OG_IMAGE}}": data.get("og_image") or share_url(POST_IMAGES.get(slug, "network")),
        "{{JS_TITLES}}": ",\n    ".join(f"{l}: {json.dumps(data['title'][l], ensure_ascii=False)}" for l in LANGS),
        "{{TAGS}}": "\n        ".join(f'<a class="tag" href="#">{t}</a>' for t in data["tags"]),
    }
    for l in LANGS:
        reps[f"{{{{META_{l}}}}}"] = data["read_time"][l]
        reps[f"{{{{TITLE_{l}}}}}"] = data["title"][l]
        reps[f"{{{{SUBTITLE_{l}}}}}"] = data["subtitle"][l]
        reps[f"{{{{BODY_{l}}}}}"] = body_html(data["body"][l], l)
        if data.get("sources"):
            reps[f"{{{{BODY_{l}}}}}"] += "\n" + sources_html(data["sources"], l)
    reps["{{BODY_en}}"] = with_inline_ad(reps["{{BODY_en}}"])
    for k, v in reps.items():
        html = html.replace(k, v)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / f"{slug}.html"
    # Footer labels come from chrome.py; normalise the one generated link that
    # older post shells still carry the pre-rename label for.
    html = html.replace('<a href="/vr">VR &amp; AR</a>', '<a href="/vr">VR &amp; 3D</a>')
    out.write_text(html, encoding="utf-8")
    apply_site_process(out)
    # Footer chrome is not inside a marker region, so normalise the label
    # after the shared pipeline has run.
    text = out.read_text(encoding="utf-8")
    fixed = text.replace('<a href="/vr">VR &amp; AR</a>', '<a href="/vr">VR &amp; 3D</a>')
    fixed = fixed.replace('Live tech news', 'Live world &amp; tech news')
    if '<footer class="dih-footer">' in fixed and '/about#support' not in fixed:
        fixed = fixed.replace(
            '<a href="/coincompass">CoinCompass</a>\n      <a href="/privacy-policy">',
            '<a href="/coincompass">CoinCompass</a>\n      <a href="/about#support">Support the hub</a>\n      <a href="/privacy-policy">',
            1,
        )
    if fixed != text:
        out.write_text(fixed, encoding="utf-8")
    print(f"built post/{slug}.html")

if __name__ == "__main__":
    if sys.argv[1:] == ["--all"]:
        for p in sorted(POSTS_DIR.glob("*.json")): build(p.stem)
    elif len(sys.argv) == 2: build(sys.argv[1])
    else: sys.exit(__doc__)
