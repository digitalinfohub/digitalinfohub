#!/usr/bin/env python3
"""Install the six AdSense formats on every public page.

The units live in scripts/ads.py. This pass is idempotent: it removes earlier
units, the legacy wrappers and every duplicate loader, then places one plan
per page type. The loader and the bottom partner script stay inert until the
visitor accepts the consent banner; assets/consent.js then pushes each slot
once.

    python3 scripts/ad_revenue.py --dry-run
    python3 scripts/ad_revenue.py
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

from ads import FORMATS, inject  # noqa: E402

PAGE_GLOBS = (
    "*.html",
    "software/*.html",
    "games/*.html",
    "post/*.html",
    "vrgames/*.html",
    "vrexperiences/*.html",
    "community/*.html",
)


def targets() -> list[Path]:
    pages: list[Path] = []
    for pattern in PAGE_GLOBS:
        pages += sorted(ROOT.glob(pattern))
    seen: set[Path] = set()
    out: list[Path] = []
    for page in pages:
        if page in seen or page.parent.name == "scripts":
            continue
        seen.add(page)
        out.append(page)
    return out


def process(path: Path, dry: bool = False) -> tuple[int, int, bool]:
    html = path.read_text(encoding="utf-8")
    before = html.count('class="adsbygoogle"')
    out = inject(html, path.relative_to(ROOT))
    after = out.count('class="adsbygoogle"')
    changed = out != html
    if changed and not dry:
        path.write_text(out, encoding="utf-8")
    return before, after, changed


def main() -> None:
    dry = "--dry-run" in sys.argv
    updated = 0
    for path in targets():
        before, after, changed = process(path, dry=dry)
        if changed:
            updated += 1
            print(f"{'would set' if dry else 'set'} {before}->{after}  {path.relative_to(ROOT)}")
    print(f"{updated} page(s) {'to update' if dry else 'updated'}")


if __name__ == "__main__":
    main()
