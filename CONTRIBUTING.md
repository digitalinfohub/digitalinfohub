# Contributing to Digital Infohub

Thanks for helping. Digital Infohub is a free, ad-supported static technology platform: 75 browser tools, 39 guides, 13 games, 5 WebXR spaces, a news desk, CoinCompass and a community feed. Contributions of tools, fixes, translations and well-sourced guides are welcome.

By contributing, you agree that your contributions are licensed under the [GNU AGPL-3.0](LICENSE), the same licence as this repository.

## Ground rules

- **Keep the site static.** No backend services, no front-end frameworks, no heavy build step. Most generators use only the Python 3 standard library; the image builders (`scripts/og_images.py`, `scripts/build_assets.py`, `scripts/fetch_blog_images.py`) need Pillow. GitHub Pages serves the files.
- **Preserve existing URLs and features.** Do not remove working features or rename pages without a redirect plan. Do not overwrite working code just to make it cleaner.
- **Do not hand-edit generated files.** Guide pages at the site root, `techtopics.html`, `/post/*.html`, `sitemap.xml`, `llms.txt`, `assets/catalog.js` and the generated game/community pages come from scripts. Change the source (see below), then regenerate.
- **No secrets or personal data.** Never commit API keys, tokens or private user data. Community posts and chat are public.
- **Ads are in-flow and labelled.** Do not put ad code above or inside the header, hide ad containers, or place ads next to controls that invite accidental clicks.
- **Keep it accessible and fast.** Use semantic HTML, labels on inputs, visible focus, alt text, `prefers-reduced-motion` support and both themes. Test at 320 px, 390 px and desktop widths.

## Local preview

No install is needed for preview and checks (Python 3 standard library only):

```bash
python3 scripts/preview_server.py 3000
# open http://localhost:3000 — /slug resolves to slug.html
```

## Checks before you open a pull request

```bash
python3 scripts/audit_site.py          # expect: pages=196 issues=0
python3 scripts/ad_revenue.py --dry-run  # expect: 0 page(s) to update
node --check sw.js
for f in assets/*.js assets/i18n/*/*.js; do node --check "$f" || exit 1; done
python3 -m py_compile scripts/*.py
```

The GitHub Actions workflow `.github/workflows/site-checks.yml` runs the non-browser checks on pushes and pull requests: `audit_site.py`, the `ad_revenue.py --dry-run` sync check, JavaScript syntax (including guide translation chunks) and Python compilation. A browser check is still required for visual or interactive changes: test the changed page at 320 px, 390 px and desktop, check the console for errors and confirm there is no horizontal overflow.

## Generated content workflow

### Guides (Tech Topics)

1. Edit the topic entry in `scripts/topics_part1.py` … `topics_part10.py` (slug, title, meta description, sections, facts, FAQ, related slugs).
2. Run `python3 scripts/build_topics.py` (or `python3 scripts/build_topics.py <slug>` for one guide).
3. Register new guides where the other guides are listed: `techtopics.html` is rebuilt by the script, but also check `assets/hub-data.js`, `assets/chrome.js`, `assets/site.js`, `scripts/chrome.py`, `scripts/images.py`, `scripts/build_catalog.py`, `scripts/build_llms.py`, `scripts/og_images.py` and `scripts/build_article_i18n.py` as appropriate.

### Blog posts

1. Add `_posts/<slug>.json` using the existing schema. Use `[[n]]` markers for citations in the body HTML; do not hand-write reference anchors.
2. Run `python3 scripts/build_post.py <slug>` (or `--all`).
3. Verify `post/<slug>.html`, then update feeds/catalog/OG references as needed.

### Homepage translations

English copy lives in `index.html`. Japanese, Simplified Chinese, German and Korean copy live in `assets/i18n/home-{ja,zh,de,ko}.js` and load on demand through `assets/home-lang.js`. When you change a homepage string, update the English HTML and all four packs, then bump all of these together:

- `HOME_LANG_VERSION` in `scripts/ads.py`,
- the `home-lang.js?v=` query in `index.html`,
- `VERSION` in `sw.js`.

### Guide translations

Article translations are one small script per page and language: `assets/i18n/<lang>/<slug>.js` for `ja`, `zh`, `de`, `ko`, built by `scripts/build_article_i18n.py`. The four newest guides (`ssltls`, `passkeys`, `wifi7`, `webgpu`) are English-only; they do not claim hreflang alternates. If you translate them, follow the same file shape as an existing guide and add the alternates in the generator.

## Adding or changing a tool

1. Create the page under `software/` (or edit an existing tool) with unique title, meta description, canonical URL, one `<h1>`, structured data and clear privacy wording.
2. Register the tool where tools are listed: `software.html` `APPS`, `assets/hub-data.js`, `scripts/chrome.py` `TARGETS`, `scripts/apply_site.py` `PAGE_META`, `scripts/images.py` and the catalog/OG/sitemap generators as needed.
3. Run `python3 scripts/ad_revenue.py` so the shared ad slots and asset versions are in sync.
4. Keep tools local-first: no file uploads unless the page clearly says so. Handle invalid input with inline messages and wrap `localStorage` access in `try/catch`.

## Shared assets, ads and cache versions

- Shared JavaScript/CSS URLs carry a `?v=YYYYMMDD` query. Bump the matching version constant in `scripts/ads.py` (and `scripts/apply_site.py` where relevant) and run `python3 scripts/ad_revenue.py` so every page picks it up.
- Bump `VERSION` in `sw.js` (for example `dih-v126` → `dih-v127`) whenever a cached asset changes.
- `scripts/apply_site.py` normalises heads and now de-duplicates the shared `site.css` and Inter/JetBrains font links. Do not add a second copy by hand; custom display fonts are kept.
- Ad placements are defined in `scripts/ads.py` and injected by `scripts/ad_revenue.py`. Tool display units go after the tool and before the gallery/explore shelf so the tool stays above the fold on mobile.

## Pull request checklist

- [ ] The change is focused and explained in plain language (what changed and why).
- [ ] `audit_site.py` passes and changed JS/Python files pass syntax checks.
- [ ] Changed pages are checked in a browser at 320 px, 390 px and desktop with no console errors or horizontal overflow.
- [ ] Generated files are in sync with their sources (`python3 scripts/apply_site.py` prints `0 page(s) updated` on a second run); asset queries and `sw.js` cache version are bumped when assets change.
- [ ] No secrets, placeholder links, dead files or unlabelled ads were added.
- [ ] New external links that open a new tab use `rel="noopener noreferrer"`.

## Reporting bugs and ideas

Open an issue with the page URL, what you expected, what happened, your browser/device and a screenshot if helpful. For security issues, do **not** open a public issue — follow [SECURITY.md](SECURITY.md). For anything else, email [services@digitalinfohub.net](mailto:services@digitalinfohub.net).

Be respectful and constructive. Harassment, spam, misleading claims and malicious code are not welcome.
