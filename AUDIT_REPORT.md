# Digital Infohub — Full Platform Audit

**Date:** 16 December 2026  
**Scope:** live site at 320 px and 390 px (checked before changes) and the whole `digitalinfohub/digitalinfohub` repository.  
**Status:** fixes are implemented and committed on the working branch; repository checks pass and generated pages were re-synced with their builders. The live site was checked before the changes; the changed pages still need one live visual pass after deploy (the preview host requires sign-in and the local browser paths are blocked here).

---

## 1. Mobile check — live pages at 320 px and 390 px

**Method:** fresh browser context per width on the live site, third-party ad/tracker requests blocked, sequential page loads with a settle delay.

**Pages checked:** home (`/`), `/software`, `/techtopics`, `/app`, `/news`, `/games`, `/vr`, `/digi`, `/blog`, `/terminal`, `/coincompass`, `/quiz`, `/settings`, `/community/*`, `/about`, `/contact`, `/privacy-policy`, `/subscribe`, all 39 guide pages, all 65 `/software/*` tool pages and the 12 legacy root tool pages (10 `tool-*.html` plus `pomodoro.html` and `expense-tracker.html`).

**Observed:**

- No horizontal overflow, no squeezed headings or paragraphs, and no collapsed controls on the checked pages at either width.
- Home keeps one `<h1>` (`362 px` wide at 390 px, `292 px` at 320 px).
- Two false positives were dismissed after inspection: `.dih-top` is hidden (`opacity: 0`, `pointer-events: none`) until `scrollY > 700`, and blog cards only looked overlapped mid-entrance-animation at about 650 ms (stable at 1200 ms).

**Real issues found and fixed in the repository:**

| Issue | Where | Fix | Files |
| --- | --- | --- | --- |
| "Tool guide" floating button overlapped the full-screen control | `/software/*` pages using the shared helper (`assets/software-helper.js`, 27 pages). `.sh-btn` was fixed at `left:18px; bottom:18px`, over `.dih-stage-toggle` at `left:14px; bottom:14px`. At 390 px the calculator showed only Tool guide covering Full screen. | When a non-inline stage toggle is present, move `.sh-btn` to `bottom: calc(72px + env(safe-area-inset-bottom))` and the open guide panel above it (`bottom: 118px`, capped height, extra rule for short landscape screens). Uses `body:has(...)` with no markup changes. Asset query bumped to `?v=20270316` on the 27 pages. | `assets/software-helper.js`, `software/*.html` (27) |
| Legacy floating theme button overlapped the back-to-top control on About | `about.html` had an old bottom-right "◑" button (`position: fixed; z-index: 1000`) that sat on `.dih-top` (`z-index: 950`) after scrolling past 700 px. No other page had it; the header already has a theme toggle. | Removed the old theme-toggle block (13 lines); no other `themeBtn` references remain. | `about.html` |
| Tool pages put an ad and the "Fresh this week" promo card above the tool | `scripts/ads.py` placed the display unit before `<main>` on `/software/*` and right after `<div class="container">` on root tool pages. `assets/signal.js` wraps the lowest ad with the promo card, so card + 250 px ad pushed the `h1` to about 767 px on the calculator at 390 px (≈738–809 px on root tools). | Software and root tool pages now insert the display unit before `<!-- DIH:GALLERY -->` / `.dih-gallery` / `<!-- DIH:EXPLORE -->` / `.dih-explore`, falling back to `</main>`. The tool and heading come first; the labelled unit and signal card sit after the tool. Regenerated with `python3 scripts/ad_revenue.py` (77 pages changed). | `scripts/ads.py`, 77 tool pages |
| Duplicate render-blocking stylesheets and fonts | `update_head()` in `scripts/apply_site.py` did not remove pre-existing `/assets/site.css` links or default Google Fonts links, so generated pages loaded `site.css` twice (`404`, `coincompass`, `games`, `community/index`, `community/chat`, `community/post`) and most pages loaded two Inter/JetBrains font stylesheets. | Added `dedupe_default_assets()` and `font_link_covers_default()` to `apply_site.py`; `update_head()` now strips base links before adding the shared head block. Custom fonts are kept, and pages whose own font link happens to carry Inter + JetBrains Mono (e.g. merged game fonts) do not get a second default link. Combined the games font request and the three locked arcade games' custom fonts into single requests; removed the duplicate `imnav.css` link on those pages. | `scripts/apply_site.py`, `scripts/build_games_page.py`, 71 HTML pages |
| `ads.txt` comments were invalid | Lines 5–6 had inline `#SOVRN` comments after the seller records. Comments in ads.txt must be on their own line. | Removed the inline comments; kept all 17 seller records intact. Google line matches the site client `ca-pub-5443646750699471`. | `ads.txt` |

**Not yet visually verified:** the fixes above are confirmed by static checks (CSS rules present, script versions updated, ad order in HTML, duplicate-link scans at zero, audit passing). One live pass at 320 px and 390 px after deploy is still needed for the tool controls, About scroll state and tool-first ad order.

---

## 2. Focus area 1 — Asset and repository cleanup

**Findings**

- `3dmodels/model.glb` was a 1-byte placeholder; `3dmodels/foxfor9tailedfoxgame.glb` (2.48 MB) and `artwork/test.txt` had zero references.
- Root screenshots `DigitalInfohubHOME.png`, `HOME2`, `HOME3`, `BLOG`, `BLOG2`, `GAMES`, `GAMES2` were unreferenced by the site or README (about 5.5 MB).
- `assets/home-feed.js`, `assets/community-home.js` and `assets/home-feed-i18n.js` were not loaded by any page or script; `scripts/build_home_feed_i18n.py` only existed to generate the last one.
- `assets/og/` had 196 cards, all referenced; no missing local asset references were found.
- Kept on purpose: `artwork/*.jpg` (used by `vrexperiences/artify-space.html` through raw GitHub URLs), `DigitalInfohubLogo.png` (used by `scripts/build_assets.py` and `scripts/fetch_blog_images.py`), root `digi.png` (fallback URL in `assets/digi.js`).
- `assets/i18n/` holds 35 guides × 4 languages = 140 per-page files, all matched to guide pages; no orphaned translation files.

**Done**

- Deleted both GLB files (and the empty `3dmodels/` folder), `artwork/test.txt`, the three dead JS assets, the dead generator and the seven unreferenced root PNGs: **8.06 MB removed**.
- Re-scanned all `assets/**` against HTML/JS/CSS/JSON/Markdown: **0 unreferenced files, 0 missing referenced assets**.
- All 196 OG cards still resolve and match their page metadata.

**Deeper / optional**

- Move build-only `DigitalInfohubLogo.png` (1.6 MB) out of the published root into `scripts/assets/` and update both build scripts.
- Move `digi.png` into `assets/` and update the fallback in `assets/digi.js`; that needs a `digi.js` query bump and `sw.js` bump.
- Add an orphan-asset check to `audit_site.py` so dead files cannot come back.

---

## 3. Focus area 2 — Performance and bundle diet

**Findings (before changes)**

- Home loaded about 14 scripts (`qrcode.min.js`, `hub-lang.js` 47.5 KB, `hub-data.js` 64 KB, `hub-prefs.js` 49 KB, `community-config.js`, `community.js` 53.5 KB, `dih-reactions.js`, `hub-feed.js`, `home-lang.js` 63 KB, `site.js` 53 KB, `home-v3.js`, `site-data.js`, `home-feed-data.js`, `home-stream.js` 22 KB, `chrome.js`, `home-app.js`) and several stylesheets (`site.css` 169 KB, `hub-feed.css` 49.5 KB, `home-stream.css` 20 KB, `home.css` 23 KB, `promo.css`) plus about 37.6 KB inline CSS, 19 KB inline JS and render-blocking Google Fonts.
- `assets/home-lang.js` shipped Japanese, Simplified Chinese, German and Korean dictionaries to every visitor, even English-only ones.
- Duplicate `site.css` and font links (above) added render-blocking requests on most pages.
- `assets/i18n/` per-guide chunks were already on-demand by design (good); the four newest guides had no translations.

**Done**

- Split `assets/home-lang.js`: core is now about **8.6 KB** (selector list, language state, loader). Language packs load on demand from `assets/i18n/home-ja.js` (20.7 KB), `home-de.js` (17.8 KB), `home-ko.js` (18.4 KB), `home-zh.js` (16.4 KB) on disk. English visitors no longer download about 55 KB of unused copy; a non-English visitor loads only one pack. Pack data is byte-for-byte identical to the old dictionaries (SHA-checked in a Node harness covering initial load, switching to German, back to English, Korean load failure + retry, `?lang=zh` precedence, and pack integrity). Versions bumped in `index.html` (`home-lang.js?v=20270316`), `HOME_LANG_VERSION` in `scripts/ads.py`, and `sw.js` (`dih-v126`).
- Removed duplicate base CSS/font requests (see section 1): 194 of 196 pages now make exactly one Google Fonts stylesheet request; `vrgames/neon-breach.html` keeps its original Orbitron/Rajdhani + Inter pair; one standalone page has no external fonts.
- Re-synced all generated and hand-authored pages with their builders (`scripts/apply_site.py`, `scripts/build_topics.py`, `scripts/build_post.py --all`, `scripts/ad_revenue.py`), so JSON-LD matches the current generator (Organization `sameAs` links and the `/?q=` search URL template). `apply_site.py` now preserves page-specific icons (the CoinCompass SVG favicon), uses one Google Fonts family parser, and reports changes from disk so a clean repeat run prints `0 page(s) updated`. `scripts/og_images.py`, `build_assets.py` and `fetch_blog_images.py` need Pillow; they are not needed for preview, audit or the text builders.
- Removed dead JS files and dead generator; versioned the previously unversioned `promo.css` in `index.html`.
- `llms.txt` counts checked against disk: 75 tools, 39 guides, 13 games, 5 WebXR spaces, 33 posts — correct.

**Deeper refactors (planned, not done in this pass)**

1. **Defer below-the-fold homepage modules.** `index.html` loads community, feed, stream and app scripts up front. Load community/feed/stream modules only when their sections approach the viewport (IntersectionObserver), keeping nav/search/hero synchronous.
2. **Split `assets/hub-lang.js` (47.5 KB)** the same way as `home-lang.js`; it is also loaded by `settings.html`.
3. **Trim `assets/site.css` (169 KB)** — extract above-the-fold critical CSS into the head for key templates and load the rest non-blocking; audit unused rules with a coverage pass before deleting anything.
4. **Lazy-load `assets/hub-data.js` (64 KB)** on non-hub pages where it is only used by search/explore.
5. **CSS containment** (`content-visibility: auto` with `contain-intrinsic-size`) on long guide/post sections and off-screen home shelves to cut initial layout work.
6. **Font loading:** consider self-hosting the two main families with `font-display: swap` and preloading only the used weights; avoid adding font files without measuring.

---

## 4. Focus area 3 — Ad layout and monetization balance

**Findings**

- `ads.txt` was invalid because of the two inline `#SOVRN` comments; fixed.
- Tool display units sat in front of the tool and promo card (fixed above). Listings, guides and posts use labelled in-flow units; ads are kept out of the header and away from gameplay and tool controls.
- `assets/ads-init.js` keeps top-anchor units from covering the sticky header (`.dih-top-anchor-hidden`) while leaving bottom anchors, auto-link chips and in-flow units alone; slow fills get 15 s before a slot is hidden.
- Reserved height exists for older `.dih-ad-slot .adsbygoogle` (250 px, 220 px on mobile) and `.ad-box-inline` (250–260 px); the current `.dih-ad-block` units have a labelled frame and collapse only when AdSense reports unfilled or after the stall timeout.
- `assets/home-stream.css`, `assets/hub-feed.css` and `assets/promo.css` keep ad labels distinct and keep feed cards readable; no dark-pattern placements were found.
- The subscribe form posts to the existing Brevo (sibforms) endpoint; spam protection is provider-side. No code change was needed.

**Done**

- Valid `ads.txt` (17 records, Google direct line matching the on-page client).
- Tool-first display placement across 77 pages; labelled units; no hidden containers, no refresh code, no ads before/inside the header.
- Ads remain non-personalised (as configured in `ads-init.js`) and the privacy policy covers advertising/sponsors.

**Deeper / account-side (not site code)**

1. **Consent (GDPR/EEA/UK):** do not hand-roll an ad gate that loads AdSense only after a custom banner; Google requires a certified CMP for ads in those regions. Set up a Google-certified consent message in AdSense Privacy & messaging so Google manages consent and non-personalised fallback. A separate analytics/consent banner can be added later if analytics are introduced.
2. **AdSense Offerwall / rewarded overlay:** previous live checks found a Google-injected "Unlock this site" full-screen focus trap on some visits. That comes from account-side Privacy & messaging settings, not site code; switch Offerwall off in AdSense and check Labs/Auto-optimize. Verify it is gone on live after deploy.
3. **Measure, don't guess:** Active View, RPM and Core Web Vitals from ads need real AdSense field data; the headless browser cannot confirm ad fill or revenue.
4. **Revenue options that fit the brand:** labelled sponsor slots on the homepage/tools index, newsletter sponsorship (the Brevo list already exists), and clearer cross-links from guides to relevant tools. No paywalls, interstitials or click-bait controls.

---

## 5. Focus area 4 — Community and interactive features

**Review of:** `assets/community.js`, `assets/community-pages.js`, `assets/community-config.js`, `assets/dih-reactions.js`, `assets/explore.js`, `assets/arcade.js`, `community-api/worker.js`, `_arcade/*.html`.

**Findings**

- `community-pages.js` builds DOM with `textContent`/`h()` and a `safeHref()` helper; `explore.js` escapes catalog output with `esc()` and uses `encodeURIComponent` for query links; `community.js` escapes user posts and chat through `esc()`; `dih-reactions.js` works with bounded API ids/labels. No direct `innerHTML` of raw user input was found in the main community modules.
- Error fallbacks exist when feed/chat fetches fail; the community config supports remote mode and a local-only mode, and queued posts are kept on-device when the API is unreachable.
- `arcade.js` storage helpers are wrapped in `try/catch`; high scores and state fall back cleanly when `localStorage` is blocked.
- `_arcade/*.html` are self-contained full-screen arcade cabinets; `block-defender.full.html` uses `innerHTML` for fixed internal strings, and the other two have none. They are not part of the main community data path.
- The community API worker applies validation, rate limits, link rules and report thresholds server-side, per `community-config.js`; the browser holds only a random token whose SHA-256 hash is stored.
- `community-api/` contains a Cloudflare-style worker config (`wrangler.jsonc`) and `worker.js`; no secrets are stored in tracked files (only a public API origin in `community-config.js`).

**Residual risks / deeper work**

- This was a targeted source review, not a full penetration test. Before opening new user-generated features, re-check `community-api/worker.js` for rate-limit edge cases, payload size caps and report-abuse flows on the server.
- Consider a strict CSP in report-only mode first (AdSense, inline scripts and the worker/API origins need allowlisting); a blocking CSP was not added here because it could break ads and community calls.
- Add explicit offline/empty-state copy checks when the API returns 5xx; current fallbacks were confirmed by code path, not by an end-to-end failure test in this pass.

---

## 6. Focus area 5 — SEO, metadata and localization consistency

**Findings**

- `python3 scripts/audit_site.py` → **`pages=196 issues=0`** (baseline and after changes). It checks titles, descriptions, canonical URLs, `h1`, Open Graph files, new-tab safety, placeholder tag links, header/ad order and more.
- JSON-LD parsed cleanly on sampled pages (`index.html`, `about.html`, a tool page, `webgpu.html` with four blocks, `games.html`).
- `sitemap.xml` has 195 URLs; `robots.txt` is valid; `site.webmanifest` parses and lists the 192/512 icons and shortcuts.
- `assets/og/` has 196 cards, all referenced, no missing files.
- Home declares `hreflang` for `en`, `ja`, `zh`, `de`, `ko` and `x-default`; homepage copy and packs cover all five. Guides 1–35 have four translation files each; the four newest guides (`ssltls`, `passkeys`, `wifi7`, `webgpu`) are English-only and make no false `hreflang` claims.
- **AI disclosure was missing from the site** (it only existed in the old README). Added a short paragraph in `about.html` under "Who builds it, and how it is paid for" linking the privacy policy, and linked that section from the README.
- Financial content already carries "not financial advice"/educational wording in `coincompass.html` and `terms.html`.
- **Maintainability gap:** `_posts/` has JSON sources for only 9 of 33 `/post/*.html` pages. The other 24 are legacy HTML that `scripts/build_post.py` cannot regenerate from JSON.
- **Legacy duplicate tool URLs:** `/pomodoro.html` and `/expense-tracker.html` coexist with `/software/pomodoro` and `/tool-pomodoro.html` / `/tool-expense-tracker.html`. Each page has its own canonical and unique metadata, so there is no duplicate-metadata error, but search equity is split.

**Done**

- On-site AI disclosure added.
- Homepage copy split into on-demand packs without changing any visible string (verified pack integrity).
- Duplicate head assets removed; `llms.txt` counts match disk (75 / 39 / 13 / 5 / 33).
- README rewritten, LICENSE (AGPL-3.0), CONTRIBUTING.md, SECURITY.md and audit docs added.

**Deeper / manual**

1. Choose canonical URLs for the legacy duplicate tools (suggest keeping `/software/*` for modern tools and adding 301/meta-refresh redirects from the legacy root copies only after checking traffic), then update sitemap/nav. Not changed now to preserve existing URLs.
2. Backfill `_posts/<slug>.json` for the 24 legacy posts or mark them clearly as legacy; this keeps future rebuilds safe.
3. Translate the four newest guides (or keep them English-only deliberately); do not add hreflang until translations exist.
4. GitHub repository metadata: the repo description still says "Config files for my GitHub profile" — change it in GitHub Settings (suggested: "Digital Infohub — free browser tools, tech guides, news, games and WebXR. Static site built with HTML, CSS, JS and Python."), and add topics such as `digital-infohub`, `static-site`, `vanilla-javascript`, `web-tools`, `webxr`, `pwa`, `github-pages`, `python-build-scripts`.
5. Profile settings to update manually: bio, website link, location, status and pinned repositories — see the README checklist in the final hand-off (only the owner can change GitHub profile/repo settings).

---

## 7. Full-platform review summary (remaining phases)

| Area | What was checked | Done in this pass | Remaining / deeper |
| --- | --- | --- | --- |
| Design & UX | Shared header/footer/theme system, responsive layouts at 320/390, focus states and reduced motion in shared CSS | Fixed two mobile control overlaps and removed a legacy floating button | Full visual polish pass on every template; screenshot review after deploy |
| Homepage | Hero search, sections, scripts, copy packs | Language packs load on demand; duplicate links removed; homepage version updated | Lazy-load below-fold modules; split `hub-lang.js`; trim inline CSS/JS |
| Software & apps | 65 tool pages + 10 root tools + legacy copies; ad placement; shared helper | Tool ads moved below the tool; helper controls no longer collide; versions bumped | Run a per-tool functional smoke test; review tool privacy claims one by one; consolidate duplicate root tool URLs |
| Navigation & integration | Header/footer, search, catalog, internal links, sitemap | Audit verifies local links and metadata; no unreferenced assets | Plan redirects for legacy tools; add more contextual related links in older guides |
| Performance | Home script/CSS payload, fonts, translations, service worker | Home copy split; duplicate stylesheets/fonts removed; dead JS removed; SW `dih-v126` | Steps listed in section 3; measure Lighthouse/CWV after deploy |
| SEO & discoverability | Titles, descriptions, canonicals, JSON-LD, OG, sitemap, robots, `llms.txt` | AI disclosure on-site; docs; `llms.txt` verified; OG references verified | Backfill `_posts` JSON; legacy tool canonical plan; repo description/topics |
| Security & privacy | Community modules, XSS sinks, storage guards, external links, secrets scan | Confirmed escaping and storage guards; removed dead scripts; SECURITY.md added | Worker-side rate-limit/payload review; strict CSP in report-only mode; full dependency/third-party review |
| Content quality | Guides, posts, tools, disclaimers, empty/error states | AI transparency added; docs updated | Backfill legacy posts; review older guides/posts for stale claims; translate newest guides |
| Revenue & growth | `ads.txt`, ad placement, feed/ad CSS, subscribe form | Valid `ads.txt`; tool-first placements; reserve/stall logic verified in code | Configure certified CMP and disable Offerwall in AdSense; measure RPM/Active View; consider labelled sponsorships |
| Build & repo hygiene | README, LICENSE, CONTRIBUTING, SECURITY, editorconfig, CI, AGENTS.md, changelog | All added/updated; AGPL-3.0 licence text; lightweight CI workflow using existing stdlib audit + syntax checks | Optional html-validate/link-check/Lighthouse CI as a separate workflow (adds Node dependencies; not added to avoid unrequested packages) |

**Compliance items intentionally not hand-rolled:** a custom cookie-consent gate that withholds AdSense until consent is unsafe without a Google-certified CMP; configure the CMP in AdSense instead. Similarly, changing the GitHub repo description, topics, profile bio, location, pinned repos and social preview can only be done in GitHub settings.

---

## 7b. GitHub profile and repository hand-off

These items live in GitHub settings and cannot be changed from repository files. They answer the profile/README brief directly; only the owner can apply them.

**Information I still need from you (not in the repository, so not invented here):**

- your location for the GitHub profile (the repo has no location);
- which design tools you actually use day to day (Figma, Canva, Illustrator, GDevelop, etc.) and whether TensorFlow is still part of your learning — the old README mentioned TensorFlow, but no TensorFlow code exists in this repo, so it was not claimed in the new README;
- names and links for any separate repositories for the Random Ryan games, AI tools or clients that should be pinned or added under "Our Projects" (the only repository available here is `digitalinfohub/digitalinfohub`);
- a profile photo or avatar you want used for the GitHub profile and social preview.

**Repositories to pin**

| Priority | Repository | What it needs before pinning |
| --- | --- | --- |
| 1 | `digitalinfohub/digitalinfohub` | New README (done), LICENSE (done), description (change from "Config files for my GitHub profile" to "Digital Infohub — free browser tools, tech guides, news, games and WebXR. Static site built with HTML, CSS, JS and Python."), topics (`digital-infohub`, `static-site`, `vanilla-javascript`, `web-tools`, `webxr`, `pwa`, `github-pages`, `python-build-scripts`), and a social preview image (`assets/og/home.jpg`). |
| 2 | Random Ryan games repository (if separate) | Short README with a screenshot, one-line description, `gdevelop` / `game` topics, licence, and a link back to https://digitalinfohub.net/games. |
| 3 | AI tools repository (if separate) | README explaining what the tool does and how to run it, screenshots, topics (`ai-tools`, `web-app`), licence, and a link to https://digitalinfohub.net/software. |

Until separate repositories exist with their own READMEs, screenshots and licences, pin only `digitalinfohub/digitalinfohub` rather than empty or placeholder repos.

**Profile settings to update**

- **Bio:** `Designer and founder of Digital Infohub. I build free browser tools, tech guides, games and WebXR with AI-assisted workflows.`
- **Website:** `https://digitalinfohub.net/`
- **Location:** add your real location (needed from you).
- **Status:** `Building free browser tools and plain-language tech guides at Digital Infohub`.
- **Social links:** Facebook, Instagram, TikTok, LinkedIn, YouTube and Bluesky links already listed in the site's Organization JSON-LD can be added to the profile.
- **Profile README:** this repository's `README.md` doubles as the public project and founder profile; if you create a separate `digitalinfohub/digitalinfohub` profile repo later, copy the English/Japanese/Chinese header, TOC and About sections there.

## 8. Verification performed

| Check | Result |
| --- | --- |
| `python3 scripts/audit_site.py` | `pages=196 issues=0` |
| `python3 scripts/apply_site.py` (after sync/rebuild) | `0 page(s) updated` on repeat; idempotent |
| `python3 scripts/build_topics.py` and `python3 scripts/build_post.py --all` | Exit 0; sitemap 195 URLs; generated pages match current generator; CoinCompass SVG favicon retained |
| `python3 scripts/ad_revenue.py --dry-run` | `0 page(s) to update` (site in sync with ad/version plan) |
| `node --check` on `assets/home-lang.js`, `assets/software-helper.js`, `sw.js` and `assets/i18n/home-{ja,zh,de,ko}.js` | Pass |
| Node harness for the language-pack loader (init, switch de/en, failed ko + retry, `?lang=zh`, dictionary integrity) | Pass, 0 mismatches across 129 selectors |
| `python3 -m py_compile scripts/*.py` | Pass |
| JSON-LD parsing on `index`, `about`, software calculator, `webgpu`, `games` | Pass (0 invalid blocks) |
| `site.webmanifest` JSON parse | Pass |
| Duplicate base stylesheet / font scan across 196 pages | 0 duplicate base links; 194 pages with one font stylesheet, 1 with its original custom+base pair, 1 with no external font |
| Orphan and missing asset scan | 0 unreferenced, 0 missing |
| Live mobile checks at 320/390 (before changes) | No horizontal overflow or squeezed text; 4 issue classes identified above |
| Regenerated page sync | 188 files changed vs the previous commit — mostly JSON-LD `sameAs`/search-template updates, refreshed last-updated dates and `sitemap.xml` lastmod; no missing assets or duplicate base links |

**Not verified in this environment:** live behaviour of the changed pages after deploy (tool button offset, About scroll state, ad position/promo card below the tool, and language pack switching in a real browser); real AdSense fill/RPM; Lighthouse scores; GitHub Actions run on GitHub. The preview server requires sign-in and local browser access is blocked here. After pushing to `main`, re-run the 320/390 check on `/software/calculator`, one root tool page, `/about`, `/` with `?lang=ja`/`?lang=de`, and `/games/block-defender`.

---

## 9. Files changed in this pass

- **Mobile / ads / head:** `assets/software-helper.js`, `software/*.html` (27 helper pages), `about.html`, `scripts/ads.py`, `scripts/apply_site.py`, `scripts/build_games_page.py`, `ads.txt`, `index.html`, 77 tool pages regenerated for ad order, 71 pages de-duplicated, `games.html` + 3 locked arcade game pages font merge.
- **Performance / cleanup:** `assets/home-lang.js`, `assets/i18n/home-{ja,zh,de,ko}.js`, `sw.js`, deleted `3dmodels/*`, `artwork/test.txt`, `assets/home-feed.js`, `assets/community-home.js`, `assets/home-feed-i18n.js`, `scripts/build_home_feed_i18n.py`, 7 root `DigitalInfohub*.png` screenshots.
- **Docs / repo:** `README.md`, `LICENSE` (AGPL-3.0), `CONTRIBUTING.md`, `SECURITY.md`, `AUDIT_REPORT.md`, `.editorconfig`, `.github/workflows/site-checks.yml`, `AGENTS.md`, `CHANGELOG_AGENT.md`.
- **Audit follow-up:** `scripts/apply_site.py` icon preservation/font helper/accurate change count; 146 hand-authored pages re-normalised; all guides rebuilt with `scripts/build_topics.py` (including `techtopics.html`, `sitemap.xml`, `robots.txt`); 9 JSON posts rebuilt with `scripts/build_post.py --all`; 24 legacy posts re-normalised; `scripts/ad_revenue.py` re-synced (0 pending updates afterwards); workflow and docs corrected.
