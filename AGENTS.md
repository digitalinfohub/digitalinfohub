# Blog workflow
Static trilingual blog (EN/JA/ZH). Posts live in /post as self-contained HTML.
Never hand-edit files in /post — always regenerate from the template.

To create a new post:
1. Write `_posts/<slug>.json` (see existing examples for the schema). Use [[n]] markers for inline citations in the body HTML — do NOT hand-write reference anchors.
2. Run `python3 scripts/build_post.py <slug>` (stdlib only — no installs needed). Use `--all` to rebuild every post.
3. Verify post/<slug>.html renders correctly, then commit and publish.

# Tech Topics

The Tech Topics guides at the site root (`/artificialintelligence`, `/robotics`, ...)
and `techtopics.html` are generated. Never hand-edit them.

1. Edit the topic content in `scripts/topics_part1.py` … `topics_part4.py` (one entry per
topic: slug, title, meta description, sections, facts, FAQ, related slugs).
2. Run `python3 scripts/build_topics.py` (stdlib only). Use `python3 scripts/build_topics.py <slug>`
   to rebuild a single guide.
3. The build also refreshes `techtopics.html`, `sitemap.xml` and `robots.txt`.
4. Preview with `python3 scripts/preview_server.py 3000`, which resolves `/slug` to `slug.html`.

# Site pipeline and checks

- The site is static. Keep pages static, preserve existing URLs and features, and do not add frameworks or backend services.
- Shared head assets: `python3 scripts/apply_site.py` normalises heads and removes duplicate `/assets/site.css` and Inter/JetBrains font links before adding the shared head block. Custom display fonts (arcade/game pages) and page-specific icons (CoinCompass SVG) are kept; never add a second base copy by hand. A second run on a clean tree must print `0 page(s) updated`.
- Ads: `python3 scripts/ad_revenue.py` is idempotent and injects labelled in-flow units from `scripts/ads.py`. Never put ad code before or inside the header. Tool display units go after the tool and before the gallery/explore shelf.
- Homepage languages: English copy lives in `index.html`; `assets/i18n/home-{ja,zh,de,ko}.js` load on demand from `assets/home-lang.js`. When homepage copy or the loader changes, bump `HOME_LANG_VERSION` in `scripts/ads.py`, the `home-lang.js?v=` query in `index.html`, and `VERSION` in `sw.js` together.
- Any shared CSS/JS edit needs its `?v=YYYYMMDD` query bumped (matching version constants in `scripts/ads.py` / `scripts/apply_site.py`) and `sw.js` `VERSION` bumped, then `python3 scripts/ad_revenue.py` to sync pages.
- Checks before publishing:
  - `python3 scripts/audit_site.py` (expect `pages=196 issues=0`)
  - `python3 scripts/apply_site.py` (expect `0 page(s) updated` on a clean tree)
  - `python3 scripts/ad_revenue.py --dry-run` (expect `0 page(s) to update`)
  - `node --check sw.js` and `for f in assets/*.js assets/i18n/home-*.js; do node --check "$f"; done`
  - `python3 -m py_compile scripts/*.py`
  - Browser-check changed pages at 320 px, 390 px and desktop (no overflow, no console errors).
- Never commit secrets. Security reports go to services@digitalinfohub.net (see `SECURITY.md`); contribution steps are in `CONTRIBUTING.md`.
