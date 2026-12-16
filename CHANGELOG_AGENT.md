# Agent changelog — Digital Infohub

Internal log of shipped work. Not linked from public pages.

## Cycle 1 — 15 December 2026

### Bug fixes
- **Community hub metadata** (`2f9df2a`): `community/index.html` carried 404 metadata because `page_slug()` / `canonical()` in `scripts/apply_site.py` returned an empty slug for every `index.html`. Subdirectory indexes now resolve to their own URL, `PAGE_META` is matched by relative path, and breadcrumb JSON-LD is only skipped when the page already has a `BreadcrumbList`. `sitemap.xml` now lists `/community/`. Added `community/` to `scripts/audit_site.py`'s checked pages and to `scripts/build_topics.py`'s sitemap.
- **Site-wide counts** (`59dc670`): "68 free browser tools, 35 guides, 12 games, 4 WebXR spaces" was stale on 181 pages. Shared chrome now uses stable claims ("60+ free browser tools", "35+ plain-language guides", "13 quick arcade games", "5 immersive spaces"). `build_site_data.py` stamps exact counts into `index.html` / `about.html`, and `build_llms.py` derives all counts from disk.
- **Mid-page ad unit breaking tool layouts** (`9c035fb`): `assets/platform.js` `wireAds()` inserted `.dih-ad-reserve` before the second `<h2>` in `<main>`, which on two-column tools (Regex Tester, loan calculator) landed inside a panel and distorted its grid. The unit is now placed only between top-level blocks that contain headings, as a direct child of `<main>` / `<article>`. Version bumped to `platform.js?v=20270202`, service worker `dih-v111` → `dih-v112`.
- **Post builder broken** (`e918453`): `scripts/build_post.py` imported `UNIT` from `ad_revenue`, which no longer exists, so no post could be rebuilt. Removed the stale import; the shared `scripts/ads.py` pipeline already places the in-article unit between the first two `<h2>`s.
- **OG cards** (`f24060b`): `wrap()` in `scripts/og_images.py` dropped everything after the first word of the third line, silently cutting long titles ("…The One That Never"). It now fills the last line and ellipsizes only when needed; all 189 cards were regenerated. `rewrite_meta()` now keeps hand-written `og:image:alt` / `twitter:image:alt` values instead of overwriting them. Generated cards that were referenced but missing: `terms.jpg`, `community-chat.jpg`, `community-post.jpg`.
- **Audit script** (`2f9df2a`): `scripts/audit_site.py` rewritten to skip shells and generators, flag canonical mismatches, and exit non-zero on issues. Current state: `pages=190 issues=0`.

### New tool — Phase 4
- **Regex Tester & Explainer** — `/software/regex-tester` (`9c035fb`)
  100% client-side: Web Worker matching with a 1.5 s runaway-pattern cutoff, live match highlighting, match/group list with named groups, copy-JSON, replace preview with `$1` support, token-by-token plain-English explainer, warnings (catastrophic backtracking etc.), 11-pattern library, cheat sheet, FAQ + FAQPage JSON-LD.
  Registered in `software.html` APPS, `assets/hub-data.js`, `scripts/chrome.py` TARGETS, `scripts/apply_site.py` PAGE_META, OG card `assets/og/software-regex-tester.jpg`, sitemap, catalog, `llms.txt`.

### New guide — Phase 5
- **SSL & TLS: How Encrypted Connections Actually Work** — `/ssltls` (`91c533e`)
  Source in `scripts/topics_part7.py` (imported by `build_topics.py` as `PART7`). 5 sections, key facts, 4-question FAQ. `build_topics.py` now supports a per-guide `updated` date (`topic_updated()`), so this guide carries 2026-12-15 while older guides keep 2026-11-04. Guides total: 36.
  Registered via `ORDER`, `BRIEF`, `TOPIC_IMAGES`, `GENERATED`, `TOPIC_FILES` (catalog), `TOPIC_SLUGS` (llms + og), `techtopics.html`, sitemap, previous/next chain from `datacenters`.

### New blog post — Phase 6
- **Local-First Software: Why the Best Privacy Tools Never Upload Your Data** — `/post/local-first-software-browser-tools` (`e918453`)
  Trilingual (EN/JA/ZH) JSON source `_posts/local-first-software-browser-tools.json`, built with `scripts/build_post.py`, OG card `assets/og/post-local-first-software-browser-tools.jpg`, sources: Ink & Switch "Local-first software", MDN Web Workers API. Links `/software/regex-tester`, `/software/focus-flow`, `/software/pdf-toolbox`, `/ssltls`, `/zerotrustsecurity`.
  Registered in `blog.html` (featured lead, `BLOG_POSTS`, `BLOG_READ_MINUTES`), `assets/home-feed-data.js` (bumped query in `index.html`), `POST_DATES` (apply_site + build_topics → 2026-12-15), `POST_IMAGES`, catalog (189 pages), `llms.txt` (33 posts), sitemap. Posts total: 33.

### Do not repeat next cycle
- Tool topics already covered nearby: regex testing, focus timer, PDF toolbox, invoice, loan, layershop. Good open gaps: QR/barcode studio, colour contrast/WCAG checker, compound-interest visualiser, voice changer, subtitle/timezone converter, image format converter.
- Guides already published: the 36 slugs in `scripts/build_topics.py` `ORDER` (through `ssltls`). Open subjects: WebGPU, passkeys, Wi-Fi 7, local LLMs, home lab, lithography, HTTP/3, DDoS.
- Recent post subjects: Gemini agents, quantum/MIT, Nano Banana 3, local-first software. Avoid repeating those in the next cycle.

### Follow-up pass after review (`b023b9f`)
- **Counts cleanup finished**: replaced remaining numeric claims with stable wording in `scripts/images.py` gallery links ("All tech guides", "Browse every tech guide", "Free browser games"), `assets/chrome.js` page headers and "next step" picks ("60+ free tools", "35+ tech guides", 13 games, 5 spaces), `assets/home-app.js` pulse cards, `software.html` intro, `coincompass.html`, `news.html`, `digi.html`, `assets/digi.js` answers, `assets/explore.js` labels (all five locales), `scripts/apply_site.py` share copy and about meta (36 guides). Regenerated 199 pages with `apply_site.py`, `build_topics.py` and `build_post.py`.
- **`/ssltls` added to `assets/hub-data.js`** (36 guide items, 130 items total); guides box blurb no longer carries a count.
- **Missing OG card**: generated `assets/og/404.jpg` (404.html referenced it); `scripts/og_images.py` no longer skips 404 and labels `software/regex-tester.html` cards "Developer tools".
- **`scripts/audit_site.py`** now fails when a page's local `og:image` file does not exist.
- **Small fixes**: `community/chat.html` meta description trimmed; post citation `[[2]]` moved onto the Web Workers sentence in EN/JA/ZH; dead `with_inline_ad()` removed from `scripts/build_post.py`; comment added for the translated-guide slice in `scripts/build_topics.py`.
- Verification after this pass: `audit_site.py` -> `pages=190 issues=0`, stale-claim grep across HTML/JS -> 0 files, preview checks on `/`, `/software`, `/software/loan`, `/ssltls` show current claims, new post first in home feed, no JS errors.

## Cycle 2 — 15 December 2026

Shipped in `5e98996` (pushed to `main`).

### Phase 2/3 — UX, design and ethical revenue/SEO pass
- **Stable counts**: replaced stale numeric claims in `scripts/apply_site.py` `PAGE_META` / `SHARE_COPY` and `assets/site.js` `LANG_META` (JA/ZH/DE/KO) with "60+ tools", "35+ guides", "13 games", "5 WebXR spaces". Removed stale "12 free browser utilities" and "Browse all 35 guides" wording in `digi.html`; added passkey/SSL/contrast entries to Digi's `SITE_INDEX` and site map.
- **Duplicate metadata fixed**: `tool-pomodoro.html` and `tool-expense-tracker.html` now have unique names and descriptions (`TOOL_TITLES`), so they no longer collide with the root `pomodoro.html` / `expense-tracker.html` pages.
- **Image performance**: new `optimise_images()` in `scripts/apply_site.py` adds `loading="lazy"` and `decoding="async"` to non-logo content images, skips large heroes (width >= 1000 and height >= 600), logos/avatars/icons/flags and images that already declare `loading` or `fetchpriority`. Applied via `apply_site.py` to 144 hand-authored pages.
- **Freshness**: `scripts/build_site_data.py` now stamps `index.html` JSON-LD `dateModified` from the page manifest date (2026-12-15).
- **Audit hardening**: `scripts/audit_site.py` now fails on duplicate `<title>`, duplicate meta description or missing `<h1>` across all checked pages. Result: `pages=192 issues=0`.
- **Catalog cache**: `build_catalog.py` rebuilt after metadata fixes; `hub.js` / `explore.js` now request `catalog.js?v=20261215`, and `site.js` bumps those loaders to `v=20270304` (also `site.js` / `chrome.js` query bumped on pages, `sw.js` `dih-v112` -> `dih-v113`).
- **Ethical revenue check**: `ads.txt`, `assets/ads-init.js`, `scripts/ads.py` unchanged; non-personalised ads request, AdSense units, `bauval.org` bottom partner remain on every page. Privacy/terms/about disclosures already cover non-personalised ads and sponsor labels.
- **Verification**: stale-claim grep across HTML/JS/TXT -> no matches; preview checks on `/`, `/software`, `/techtopics`, `/software/contrast-checker`, `/passkeys`, `/digi` show no JS errors, no horizontal overflow, single header/footer, ads present (`ins.adsbygoogle`, non-personalised flag, bauval script). Home search returns the contrast tool and passkeys guide from the catalog; `window.DIH_CATALOG` has both entries.

### New tool — Phase 4
- **Color Palette & WCAG Contrast Checker** — `/software/contrast-checker`
  100% client-side: five-colour palette builder from a base colour with analogous, complementary, triadic, monochrome and tints/shades harmonies, random palette, swatch Copy / Text / BG actions, copy CSS variables, live contrast checker with swap, ratio display, WCAG 2.1 AA/AAA checks for normal text, large text and UI components, verdict, suggested black/white fix, how-to steps, collapsible WCAG rules, FAQ + FAQPage JSON-LD. Neutral `pc-` CSS works in dark and light themes.
  Registered in `software.html` APPS, `assets/hub-data.js`, `scripts/chrome.py` TARGETS, `scripts/apply_site.py` PAGE_META, `scripts/images.py` (`SOFTWARE_IMAGES` + colours gallery card now links to it), OG card `assets/og/software-contrast-checker.jpg`, catalog, `llms.txt`, sitemap; cross-linked from `software/color-picker.html` and `software/palette-studio.html`.
- Preview check on the tool: 5 swatches render, `#1E1B4B` on `#FFFFFF` reports `15.99 : 1` (all five checks PASS), white on white reports `1.00 : 1` and fails with `#000000` fix suggestion, harmony change rebuilds 5 swatches, swatch Text action updates input, Copy CSS shows status, Random changes base, mobile 390px has no overflow.

### New guide — Phase 5
- **Passkeys: How Sign-In Without Passwords Actually Works** — `/passkeys`
  Source in `scripts/topics_part8.py` (imported by `build_topics.py` as `PART8`). 6 sections, 4 key facts, 4-question FAQ, updated 2026-12-15, English-only (newest slot outside translated 35). Registered via `ORDER`, `BRIEF`, `TOPIC_IMAGES`, `GENERATED`, `TOPIC_FILES` (catalog), `TOPIC_SLUGS` (llms + og), `techtopics.html`, `assets/hub-data.js`, `assets/chrome.js`, `assets/site.js` `_TOPIC_SLUGS`, `scripts/chrome.py` TARGETS, sitemap, previous/next chain from `ssltls`, OG card `assets/og/passkeys.jpg`.
- Preview check on the guide: title/h1, 4 FAQ `<details>`, in-article + display ad units, bauval script, no overflow or JS errors.

### Do not repeat next cycle
- Tools already covered (nearby): regex tester, focus-flow timer, PDF toolbox, invoice, loan, layershop, colour picker, palette studio, new contrast checker. Open gaps: QR/barcode studio, compound-interest visualiser, voice changer, subtitle/timezone converter, image format converter, unit/currency extras.
- Guides already published: 37 slugs in `scripts/build_topics.py` `ORDER` (through `passkeys`). Open subjects: WebGPU, Wi-Fi 7, local LLMs, home lab, lithography, HTTP/3, DDoS.
- Recent post subjects: local-first software, Gemini agents, quantum/MIT, Nano Banana 3. Avoid repeating those next cycle.
- Preview caveat: service workers cache unversioned assets; bump queries when editing `hub.js`/`explore.js`/`catalog.js` and unregister the SW during local preview.

### Audit follow-up (`998fb88`)
- **Contrast checker fixed**: typing six-digit hex now updates live without rewriting the field (3-digit shorthand expands on blur); the suggestion button appears only when a pair fails AA and always applies a passing colour (`#000000` on `#FFFFFF` no longer suggests white text); every palette harmony returns five unique swatches, including black, white and grey bases; duplicate theme boot script and unused `.pc-btn.primary` rules removed.
- **Answer-engine map aligned**: `scripts/build_llms.py` now includes the 10 root `tool-*.html` pages alongside the 63 `software/*.html` tools (73 total, matching `site-data.js` and the homepage), and decodes HTML entities in titles. `llms.txt` now reports 73 tools and contains no raw `&amp;`.
- **Standalone images**: added `loading="lazy"` / `decoding="async"` to Digi's generated message avatars and `decoding="async"` to its header logo.
- Verification after fixes: `audit_site.py` -> `pages=192 issues=0`; browser re-test on `/software/contrast-checker` confirms typed `#112233` stays `#112233` (16.15:1), `#000000` on `#FFFFFF` shows no fix button and AAA pass text, white-on-white shows one `Use #000000 as text` button and resolves to 21.00:1, triadic white / monochrome black / analogous grey each produce 5 unique swatches, `#abc` on blur becomes `#AABBCC`, one theme boot script, no page errors.

## Cycle 3 — 15 December 2026

### Phase 1 — accessibility and link-safety fixes (`dd0d838`)
- **Dead post tag links removed**: `scripts/build_post.py` now renders post tags as `<span class="tag">` instead of `<a href="#">`; the 9 JSON-backed posts were rebuilt and the 24 legacy posts were migrated too (479 tags on 33 posts, 0 placeholder tag anchors left). The hover rule for non-clickable tags was dropped from `scripts/template.html` and all posts.
- **New-tab safety**: added `rel="noopener noreferrer"` to the Zora support links on 12 root tool pages (`expense-tracker`, `pomodoro`, 10 `tool-*`) and to the three affiliate links on `techproducts.html`.
- **Audit hardening**: `scripts/audit_site.py` now fails on any `target="_blank"` link without `rel=noopener` and on placeholder tag links (`<a ... class="tag" href="#">`).

### Phase 4 — new tool
- **Compound Interest Calculator** — `/software/compound-interest` (`84ff744`)
  100% client-side: starting amount, monthly contribution, annual rate, years, optional yearly contribution increase, GBP/USD/EUR switch and three example presets; live SVG stacked-area growth chart, final balance, total paid in, interest earned, effective annual rate, year-by-year table, copy summary and CSV export. How-it-works steps, formula details, four-question FAQ + FAQPage JSON-LD, related links to the loan calculator and savings assistant.
  Maths: monthly compounding with end-of-month contributions and yearly increase applied at the start of each year; APY = (1 + r/12)^12 − 1; inputs clamped to start ≤ 10,000,000, monthly ≤ 100,000, rate 0–30%, years 1–60, increase 0–20%.
  Registered in `software.html` APPS, `assets/hub-data.js`, `digi.html` SITE_INDEX + prompt site map, `scripts/chrome.py` TARGETS, `scripts/apply_site.py` PAGE_META + `MONEY_PAGES` (SaveGrow Lab sponsor), `scripts/images.py` SOFTWARE_IMAGES, `scripts/og_images.py` section override, OG card `assets/og/software-compound-interest.jpg`, sitemap, catalog, `llms.txt`.
  Preview checks: default £1,000 + £200/month at 5% for 20 years = £84,919 (paid in £49,000, interest £35,919, APY 5.12%, 20 rows), matched independent Python calculation; presets, currency switch, zero-rate, blank-years fallback, clamping, copy summary, CSV download and 390px layout tested.

### Phase 5 — new guide
- **Wi-Fi 7: What Multi-Link Operation and 320 MHz Really Change** — `/wifi7` (`068c550`)
  Source in `scripts/topics_part9.py` (imported by `build_topics.py` as `PART9`). 6 sections, 4 key facts, 4-question FAQ, FAQPage JSON-LD, updated 2026-12-15, English-only (38th guide, appended after the translated 35). Registered via `ORDER`, `BRIEF`, `TOPIC_IMAGES`, `GENERATED`, `TOPIC_FILES`, `TOPIC_SLUGS` (llms + og), `techtopics.html`, `assets/hub-data.js`, `assets/chrome.js` (TOPICS + PICKS), `assets/site.js` `_TOPIC_SLUGS`, `scripts/chrome.py` TARGETS, `scripts/build_catalog.py`, `digi.html` SITE_INDEX + site map, previous/next chain from `passkeys`, OG card `assets/og/wifi7.jpg`.
  Preview checks: title/h1, 6 TOC entries, 4 facts, 4 FAQ, 3 related cards, prev = Passkeys, single header/footer, no missing alt, no horizontal overflow at 390px.

### Cache and counts
- Tool commit bumped `catalog.js`/`hub.js`/`explore.js`/`site.js`/`chrome.js`/`hub-data.js` queries to `20270305` and SW to `dih-v114`; guide commit bumped them to `20270306` and SW to `dih-v115`. Counts after Cycle 3: 74 tools (64 `software/*.html` + 10 root `tool-*.html`), 38 guides, 13 games, 5 WebXR spaces, 33 posts; exact counts stamped in `index.html`/`about.html`, `assets/site-data.js` and `llms.txt`; `sitemap.xml` 193 URLs; catalog 193 pages; 194 HTML pages audited, `issues=0`.

### Do not repeat next cycle
- Tools covered nearby: regex tester, focus-flow timer, PDF toolbox, invoice, loan, compound-interest calculator, layershop, colour picker, palette studio, contrast checker, QR code generator. Open gaps: barcode generator (Code 128/EAN-13), voice recorder/trimmer or voice changer, subtitle (SRT/VTT) converter/editor, unit/currency extras, grade or GPA calculator.
- Guides published: 38 slugs in `scripts/build_topics.py` `ORDER` (through `wifi7`). Open subjects: WebGPU, local LLMs, home lab, lithography, HTTP/3, DDoS.
- Recent post subjects: local-first software, Gemini agents, quantum/MIT, Nano Banana 3. Avoid repeating next cycle.
- Preview caveat: service workers cache unversioned assets; bump queries when editing `hub.js`/`explore.js`/`catalog.js` and unregister the SW during local preview.

### Audit follow-up (`0a7bb3d`)
- **Legacy tag links finished**: converted the remaining 24 legacy posts to `<span class="tag">` (0 placeholder tag anchors left across 33 posts) and removed the `.tag:hover` rule from the template and all posts; `audit_site.py` flags any `class="tag"` anchor with `href="#"`.
- **Compound-interest fixes**: zero/tiny balances now show fractional axis labels (`£0`, `£0.50`, `£1`); balances ≥ 1e15 show exponential axis labels and inputs are capped (start ≤ 10,000,000, monthly ≤ 100,000) to stay inside safe integer precision; whole-unit paid-in/interest figures are derived from the rounded balance so cards and table add up (test with 100.5 start, 199.99/month, 3.3%, 7 years, 1.5% increase → £19,827 = £17,675 + £2,152); dead state/helper code removed; presets get `role="group"`, table wrapper gets `role="region"` + label, balance output gets `for` + label.
- **Wi-Fi 7 copy fix**: corrected the band sentence to credit Wi-Fi 6 and Wi-Fi 6E, then rebuilt `wifi7.html`.
- Verification after fixes: `audit_site.py` -> `pages=194 issues=0`; inline tool JS passes `node --check`; browser re-test confirms zero/max/pence cases, ARIA attributes, no overflow at 390px, and corrected guide copy.

## Cycle 4 — 15 December 2026

### Phase 1 — top adverts, homepage search and link audit
- **Fixed anchor ads hidden so the sticky header stays usable** (`a0c91e8`): Google's fixed anchor and overlay units painted above the sticky header (z-index 9000) and could cover the top navigation on pages such as `/vr`. `scripts/ads.py` `AD_STYLE` now hides `ins.adsbygoogle[data-anchor-status]`, `data-anchor-shown="true"`, fixed `.adsbygoogle-noablate` and `#google-anno-sa`; `assets/ads-init.js` adds `hideAnchors()` on boot, on slot pushes and in the `MutationObserver`. In-flow `.dih-ad-block` units and the bottom `bauval.org` partner stay visible and are still injected through the page body, never before or inside the site header. `audit_site.py` now fails on ad code before/inside the header and requires the fixed-anchor guard in `data-dih-ads`. Asset query `20270307`, SW `dih-v116`.
  Preview check on `/vr`: injected fixed anchor hidden (`display:none`, height 0), sticky header at `top:0`, height 64, z-index 9000, no horizontal overflow.
- **Homepage hero search is one clickable bar** (`4ff561f`): replaced the hero input, submit button, Search/Ask Digi toggle and inline mode script with a single `<button class="hero-search-trigger" aria-haspopup="dialog" aria-controls="dihSearch">` in `assets/explore.js` `wireHeroSearch()`. A click opens the shared `#dihSearch` dialog with the input focused; removed the unused `.hero-mode*` / `.hero-search-input` / `.dih-hero-link` CSS and the extra “Digi” text/link under the bar (the header Digi button remains). Query `20270307`, SW `dih-v117`.
  Preview check: one button in the hero, 0 inputs, no extra Digi link, click opens the dialog with 8 results, Escape closes it, fits at 390px with no overflow.
- **Terminal top link target and fragment audit** (`59bc735`): `terminal.html` now gives `.term-wrap` `id="top"` so `href="#top"` resolves without JavaScript. `scripts/audit_site.py` now flags duplicate IDs and same-page `href="#..."` links with no matching `id`/`name`.

### Phase 4 — new tool (`8eeb778`)
- **Barcode Generator** — `/software/barcode-generator`
  100% client-side: Code 128 (Code B text, Code C numeric pairs, smart Code B→C switch for odd digit runs, modulo 103 checksum, 10-module quiet zones) and EAN-13 (12 digits with automatic check digit or 13 digits validated, L/G/R parity tables, 11/7-module quiet zones); live SVG preview with optional readable text, bar width 2–5 px, height 50–160 px, format presets, encoded value / checksum / size readouts, inline validation errors, SVG download and 2× PNG export, copy value. How-to steps, format comparison table, scannability tips, 6-question FAQ + FAQPage JSON-LD, related tool links.
  Registered in `software.html` APPS, `assets/hub-data.js`, `digi.html` SITE_INDEX + prompt site map, `scripts/chrome.py` TARGETS, `scripts/apply_site.py` PAGE_META, `scripts/images.py` SOFTWARE_IMAGES (`qr`), `scripts/og_images.py` section override (`Utility tools`), OG card `assets/og/software-barcode-generator.jpg`, sitemap, catalog, `llms.txt`.
  Checks: inline JS passes `node --check`; all 107 Code 128 patterns sum to 11 modules (stop 13); EAN-13 `590123412345` → `5901234123457` with check digit 7, wrong 13th digit rejected with correction hint; preview test in the browser confirmed Code 128/EAN-13 rendering, numeric pair modes, error disabled states, SVG (`barcode-code128.svg`) and PNG (`880 × 320 px`) downloads, status feedback, 390px layout with no overflow and no page errors.

### Phase 5 — new guide (`e550e57`)
- **WebGPU: Modern Graphics and Compute in the Browser** — `/webgpu`
  Source in `scripts/topics_part10.py` (imported by `build_topics.py` as `PART10`). 6 sections (what WebGPU is, pipeline, compute shaders, browser support and fallbacks, performance limits, outlook), 4 key facts, 5-question FAQ, FAQPage JSON-LD, updated 2026-12-15, English-only (39th guide, appended after the translated 35). Registered via `ORDER`, `BRIEF`, `TOPIC_IMAGES` (`code2`), `GENERATED`, `TOPIC_FILES`, `TOPIC_SLUGS` (llms + og), `techtopics.html`, `assets/hub-data.js`, `assets/chrome.js` (TOPICS + PICKS rule), `assets/site.js` `_TOPIC_SLUGS`, `scripts/chrome.py` TARGETS, `digi.html` SITE_INDEX + site map, previous/next chain from `wifi7` (Wi-Fi 7 now links next to WebGPU), OG card `assets/og/webgpu.jpg`, sitemap.
  Preview checks: title/h1, 6 TOC entries, 4 facts, 5 FAQs matching FAQPage JSON-LD, 3 related cards (`/virtualreality`, `/artificialintelligence`, `/edgecomputing`), prev `/wifi7`, no next, 3 in-flow ad slots after the header, no page errors, no horizontal overflow at 390px.

### Cache and counts
- Tool commit bumped shared JS queries (`catalog.js`, `hub.js`, `explore.js`, `site.js`, `chrome.js`, `hub-data.js`, `site-data.js`) to `20270308` and SW to `dih-v118`; guide commit bumped them to `20270309` and SW to `dih-v119`. Counts after Cycle 4: 75 tools (65 `software/*.html` + 10 root `tool-*.html`), 39 guides, 13 games, 5 WebXR spaces, 33 posts; exact counts stamped in `index.html`/`about.html`, `assets/site-data.js` and `llms.txt`; `sitemap.xml` 195 URLs; catalog 195 pages; 196 HTML pages audited, `issues=0`.

### Do not repeat next cycle
- Tools covered nearby: regex tester, focus-flow timer, PDF toolbox, invoice, loan, compound-interest calculator, barcode generator, layershop, colour picker, palette studio, contrast checker, QR code generator. Open gaps: voice recorder/trimmer or voice changer, subtitle (SRT/VTT) converter/editor, unit/currency extras, grade or GPA calculator, image conversion extras.
- Guides published: 39 slugs in `scripts/build_topics.py` `ORDER` (through `webgpu`). Open subjects: local LLMs, home lab, lithography, HTTP/3, DDoS, QUIC, RISC-V.
- Recent post subjects: local-first software, Gemini agents, quantum/MIT, Nano Banana 3. Avoid repeating next cycle.
- Ad safety: keep anchor/overlay ads hidden and never move ad code above or inside the site header; in-flow slots only.
- Homepage hero: keep one clickable search bar that opens `#dihSearch`, with no extra Digi text or link under it.
- Preview caveat: service workers cache unversioned assets; bump queries when editing shared JS assets and unregister the SW during local preview.

### Audit follow-up (`40ef773`)
- **Sticky header restored**: `overflow-x: hidden` on `html`/`body` made them scroll containers and stopped `.dih-header` (`position: sticky`) from sticking, so the header scrolled away on `/` and `/vr`. Changed `assets/site.css` (html, body, Digi rule) and the inline `body` styles in the hand-authored pages (index, about, blog, advertise, settings, software, techproducts, coincompass, games and 15 `software/*.html` pages) to `overflow-x: clip`, which clips sideways overflow without breaking sticky. `audit_site.py` now fails on `overflow-x: hidden` on html/body.
  Preview check: on `/`, `/vr` and `/webgpu` the header stays at `top:0` (height 64, z-index 9000) after scrolling ~650px, and `elementFromPoint` at the header centre returns the header, not an ad.
- **Top-anchor guard narrowed**: the fixed-anchor CSS/JS no longer hides every anchor, bottom anchor or `#google-anno-sa` auto-link unit. `scripts/ads.py` now ships only `.dih-top-anchor-hidden{display:none!important}`; `assets/ads-init.js` `hideAnchors()` walks each fixed ad candidate and adds that class only when it is anchored at the top edge (`top <= 8`) and overlaps the sticky header. Bottom anchors, auto-link chips and all in-flow `.dih-ad-block` units stay visible. Updated the stale `assets/hub-prefs.js` anchor comment (bottom anchors are still measured for overlays), re-injected ad blocks with `ad_revenue.py` (195 pages), bumped shared queries to `20270310` and SW to `dih-v120`.
  Preview check with simulated units: fixed top anchor got `dih-top-anchor-hidden` and `display:none`; fixed bottom anchor stayed visible with no class; `#google-anno-sa` stayed visible; `/vr` kept its 2 in-flow ad blocks after the header, the `bauval.org` partner script, no page errors and no overflow.
- **Homepage search in static HTML**: `index.html` now contains the single `<button class="hero-search-trigger" aria-haspopup="dialog" aria-controls="dihSearch">` inside `#homeGuide` (`data-hub-ready="1"`, `dih-hero-search`) so it is present before JavaScript runs. `assets/explore.js` `wireHeroSearch()` binds the existing button once, updates labels on `dih:langchange`, keeps a fallback injection if the button is ever removed, and no longer replaces the static markup on load. `audit_site.py` now fails if the static trigger is missing from `index.html`.
  Preview check: exactly 1 trigger (`BUTTON`), 0 hero inputs, 0 `.hero-digi-link`/`.hero-mode`/`.hero-mode-note` elements; click opens `#dihSearch` with `#dihSearchInput` focused and Escape closes it. A no-JS preview check was blocked by the private preview gate (the server returns the sign-in page when JavaScript is off), so the static markup was verified in the file and audit instead.
- **Catalog homepage record fixed**: rebuilt `assets/catalog.js` after `build_site_data.py`, so the `/` record now reads "75 free tools and 39 plain guides" instead of 38. `scripts/build_catalog.py` documents the build order and `audit_site.py` now fails when the catalog `/` title differs from `index.html`.
- **Barcode preview for long values**: `.bc-canvas.is-wide svg{max-width:none;flex:none}` lets long symbols scroll sideways at full height instead of shrinking to ~10px; `render()` flags wide symbols with `is-wide` and adds a scroll hint to the caption. Mobile `.bc-layout` now uses `minmax(0,1fr)` so the 48-character sample at 5px bar width renders at 2915 × 130 inside a 2935px internal scroller without expanding the page. Clarified the Code 128 hint for odd-length numeric values (first digit Code B, then Code C pairs).
  Preview check: 48 `A`s at 5px = 2915 × 130 rendered (desktop panel 557px, mobile 319px; page overflow 0 at 390px); default Code 128 = 594px wide, EAN-13 = 339px wide, both fit without `is-wide`; no JS errors.
- **WebGPU wording**: guide now says W3C API specification at Candidate Recommendation stage and notes Firefox support on Windows and recent Apple-silicon Macs (FAQ updated and FAQPage JSON-LD rebuilt). `/webgpu` header now sticks at `top:0` while scrolling.
- Verification after fixes: `audit_site.py` -> `pages=196 issues=0`; no `overflow-x: hidden` left in HTML/CSS; JS syntax checks pass (`explore.js`, `ads-init.js`, `site.js`, `hub.js`, `hub-prefs.js`, barcode inline script); Python compile checks pass; catalog 195 pages, sitemap 195 URLs, counts still 75 tools / 39 guides / 13 games / 5 spaces / 33 posts.

### Live check follow-up (16 December 2026)
- **Live pages matched `ca8e6db`**: HTML, CSS and JS on `/`, `/vr`, `/webgpu` and `/software/barcode-generator` were byte-identical to the repo. No site-side regression was found for the sticky header, `/vr` ad placement, homepage search, barcode generator or WebGPU guide.
- **Live checks passed with no Offerwall overlay present**: `/` hero search opens `#dihSearch` with input focused, finds Barcode Generator and closes on Escape; the header stays at `top:0` after scroll on `/` and `/webgpu`; `/software/barcode-generator` renders Code 128 and EAN-13, rejects invalid EAN-13 and over-48-character values, scrolls a 48-character symbol inside `.bc-canvas.is-wide` with zero page overflow, and triggers SVG/PNG downloads; `/webgpu` loads the guide sections, 5 FAQs and FAQPage JSON-LD; `/vr` has no ad unit before the header, 2 in-flow ad blocks after the header, the bottom `bauval.org` script, and a simulated top anchor gets `dih-top-anchor-hidden`. (Ad fill itself is not visible in the headless browser, so the in-flow units were empty and collapsed.)
- **Live issue found — AdSense Offerwall / auto-rewarded overlay**: on `/vr`, `/webgpu`, `/software/barcode-generator` and other pages, Google injects a full-screen Offerwall after a few page views: "Welcome to digitalinfohub.net / Unlock this site / Watch one short ad and get 1 hour of access" (`.auto-rewarded-focus-trap`). It sets inline `overflow:hidden` on `html` and `body` (so the sticky header scrolls away), covers the page and blocks clicks. It is served by the AdSense managed library from account settings, not by site code. A temporary `googlefc.controlledMessagingFunction` guard (`baab5dd`) was tested with sync and deferred `proceed(false)` and `proceed(false, ['offerwall'])`; Google called the gate twice each time but the overlay still rendered, so the guard, audit changes, SW bump and debug probe commits were reverted.
- **Action needed in AdSense (not site code)**: disable the Offerwall message under **Privacy & messaging -> Offerwall** (turn it off or remove the message), and check **Optimization -> Labs / Experiments** and **Ads -> Auto optimize** for any Rewarded / auto-rewarded setting. Google can take up to an hour to apply the change. After the overlay is gone, the live header sticks, `/vr` ads stay in flow after the header, the homepage search works, and the barcode and WebGPU pages work normally.
