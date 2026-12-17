<div align="center">
  <img src="assets/icon-192.png" alt="Digital Infohub logo: a blue and violet compass ring on a dark rounded tile" width="96" height="96">
  <h1>Digital Infohub</h1>
  <p><strong>Free browser tools, plain-language tech guides, news, games and WebXR — built in the open by one designer with AI-assisted workflows.</strong></p>
</div>

[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-2f6fed.svg)](LICENSE)
[![Live site](https://img.shields.io/badge/live-digitalinfohub.net-4c8dff.svg)](https://digitalinfohub.net/)
[![Community](https://img.shields.io/badge/community-feed%20%26%20chat-7c5cff.svg)](https://digitalinfohub.net/community/post)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](#tech-stack)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](#tech-stack)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](#tech-stack)
[![Python 3](https://img.shields.io/badge/Python%203-3776AB?logo=python&logoColor=white)](#tech-stack)
[![PWA](https://img.shields.io/badge/PWA-offline%20ready-5A0FC8?logo=pwa&logoColor=white)](#tech-stack)
[![WebXR](https://img.shields.io/badge/WebXR-immersive-0ea5e9)](#tech-stack)

## Table of Contents / 目次 / 目录

- [English](#english) — [About me](#about-me) · [Tech stack](#tech-stack) · [Featured projects](#featured-projects) · [What I'm working on now](#what-im-working-on-now) · [Collaboration](#collaboration) · [AI transparency](#ai-transparency) · [Support](#support)
- [日本語 (Japanese)](#japanese) — 自己紹介 · 技術スタック · 主なプロジェクト · 現在取り組んでいること · コラボレーション · サポート
- [中文（简体）(Chinese)](#chinese) — 关于我 · 技术栈 · 精选项目 · 当前在做的事 · 合作 · 支持
- [Project docs & local setup](#project-docs)

---

<a id="english"></a>
# English

## About me

I'm Ryan, a designer and the founder of Digital Infohub. I started the site in 2023 as a curated directory on a website builder and rebuilt it as a hand-coded static platform with AI-assisted workflows. I build free browser tools, guides, games and WebXR spaces that work without accounts, and file tools that keep your data in your browser.

## Tech stack

**Web:** HTML5, CSS3, vanilla JavaScript (no front-end framework), responsive layouts, dark and light themes, WCAG-minded accessibility  
**Apps and platform:** PWA with a service worker (`sw.js`) and web app manifest, WebXR, client-side canvas/SVG tools, offline use for core pages  
**Build and tooling:** Python 3 standard-library scripts in `scripts/` generate guides, posts, catalogs, sitemaps and translations; the Open Graph card and asset builders (`scripts/og_images.py`, `scripts/build_assets.py`, `scripts/fetch_blog_images.py`) need Pillow. GitHub Pages serves the static output on the custom domain in `CNAME`  
**Community:** static front end (`assets/community*.js`) with an optional worker API and D1 database / R2 storage (`community-api/`)  
**AI:** AI tools assist with drafting some code and article text; a human tests and reviews everything before it is published  
**Design:** visual design, UI/UX, and hand-coded front ends

## Featured projects

- **Browser Toolbox — 75 free browser tools**  
  Private, local-first utilities for files, money, text, images, audio, design and study (invoice, PDF toolbox, image converter, regex tester, barcode generator, colour contrast checker, compound interest calculator and more). Tools run in your browser; file tools do not upload your data.  
  **Tech:** HTML, CSS, JavaScript, Canvas, SVG, Web Workers · **Live:** [digitalinfohub.net/software](https://digitalinfohub.net/software) · **Code:** [`software/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/software)

- **Tech Topics — 39 plain-language guides**  
  Explanations of AI, security, chips, cloud, quantum, robotics, WebGPU, Wi-Fi 7, passkeys and more, built with key facts, FAQs and sources.  
  **Tech:** Python generators (`scripts/build_topics.py`, `scripts/topics_part*.py`), static HTML, FAQ structured data · **Live:** [digitalinfohub.net/techtopics](https://digitalinfohub.net/techtopics) · **Code:** [`scripts/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/scripts)

- **Pixel Palace & WebXR — 13 browser games, 5 immersive spaces**  
  Quick arcade games plus WebXR rooms and VR games that run in the browser.  
  **Tech:** JavaScript, Canvas, WebXR, PWA-ready pages · **Live:** [digitalinfohub.net/games](https://digitalinfohub.net/games) and [digitalinfohub.net/vr](https://digitalinfohub.net/vr) · **Code:** [`games/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/games), [`vrgames/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrgames), [`vrexperiences/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrexperiences)

- **CoinCompass — live market context**  
  Crypto and stock tiles, a rule-based compass, candle charts with plain explanations, and a rule-based helper. Educational only — not financial advice.  
  **Tech:** JavaScript, Canvas/SVG, public market data feeds · **Live:** [digitalinfohub.net/coincompass](https://digitalinfohub.net/coincompass) · **Code:** [`coincompass.html`](https://github.com/digitalinfohub/digitalinfohub/blob/main/coincompass.html)

- **Digi AI & Community**  
  Digi is the in-site guide that points to tools and answers, and the community adds a public feed and live lounge chat with no account required.  
  **Tech:** vanilla JavaScript, static catalog data, community API worker with D1/R2 · **Live:** [digitalinfohub.net/digi](https://digitalinfohub.net/digi), [community feed](https://digitalinfohub.net/community/post), [Hub Lounge](https://digitalinfohub.net/community/chat) · **Code:** [`assets/community.js`](https://github.com/digitalinfohub/digitalinfohub/blob/main/assets/community.js), [`community-api/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/community-api)

- **The Digital Infohub platform itself**  
  One connected static site: 75 tools, 39 guides, 13 games, 5 WebXR spaces, a news desk, 33 blog posts, search, a terminal mode and a shared design system.  
  **Tech:** static HTML/CSS/JS, Python build pipeline, service worker, GitHub Pages · **Live:** [digitalinfohub.net](https://digitalinfohub.net/) · **Code:** [this repository](https://github.com/digitalinfohub/digitalinfohub)

## What I'm working on now

I'm building deeper Creative Studio apps, more Japan Desk helpers and a wider set of everyday utilities, while keeping the site static, fast and free. I'm also learning how to use AI-assisted development well: faster builds, human-tested results, and no paywall or account requirement.

## Collaboration

I'm open to collaborating on privacy-first browser tools, accessibility and performance improvements, Japanese / Chinese / German / Korean translations, well-sourced technology guides, and browser games or WebXR experiments.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, build and pull-request steps.
- Report security issues privately through [SECURITY.md](SECURITY.md).
- Say hello or pitch an idea: [services@digitalinfohub.net](mailto:services@digitalinfohub.net).

## AI transparency

AI tools may help draft code, guides, articles and marketing text for Digital Infohub. Every tool, guide and update is tested and reviewed by a human before publishing, and errors are corrected when found. The disclosure is also published on the site at [digitalinfohub.net/about](https://digitalinfohub.net/about#editorial).

## Support

Digital Infohub is ad-supported and free to use. If a guide or tool saved you time, you can support hosting and new work with a one-off contribution:

**[Donate with PayPal →](https://www.paypal.com/ncp/payment/T7DTEU8HG54PJ)** (one-off payment, no subscription or account needed).

---

<a id="japanese"></a>
# 日本語 (Japanese)

## 自己紹介

私は Ryan、デザイナーで Digital Infohub の創設者です。2023 年にキュレーションサイトとして始め、AI 支援のワークフローを取り入れながら、手書きコードの静的プラットフォームとして作り直しました。アカウント不要・アップロード不要で動く無料のブラウザツール、ガイド、ゲーム、WebXR スペースを作っています。

## 技術スタック

**Web:** HTML5、CSS3、バニラ JavaScript（フロントエンドフレームワークなし）、レスポンシブ対応、ダーク／ライトテーマ  
**アプリと基盤:** Service Worker と Web App Manifest による PWA、WebXR、Canvas／SVG のクライアントサイドツール、主要ページのオフライン対応  
**ビルドとツール:** `scripts/` の Python 3 標準ライブラリによる生成スクリプト（ガイド、記事、カタログ、サイトマップ、翻訳）。OG 画像・アセット生成（`scripts/og_images.py`、`scripts/build_assets.py`、`scripts/fetch_blog_images.py`）には Pillow が必要です。`CNAME` のカスタムドメインで GitHub Pages が配信  
**コミュニティ:** 静的なフロントエンド（`assets/community*.js`）と、D1 データベース・R2 ストレージを使う Worker API（`community-api/`）  
**AI:** コードや記事の下書き支援に AI を使いますが、公開前に人がテスト・確認します  
**デザイン:** ビジュアルデザイン、UI/UX、手書きコードによるフロントエンド

## 主なプロジェクト

- **ブラウザツールボックス — 無料ツール 75 種類**  
  ファイル、お金、文章、画像、音声、デザイン、学習のためのローカル完結型ツール。ファイル系ツールはデータをアップロードしません。  
  **技術:** HTML、CSS、JavaScript、Canvas、SVG、Web Workers · **公開:** [digitalinfohub.net/software](https://digitalinfohub.net/software) · **コード:** [`software/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/software)

- **Tech Topics — やさしい技術ガイド 39 本**  
  AI、セキュリティ、半導体、クラウド、量子、ロボティクス、WebGPU、Wi-Fi 7、パスキーなどを、要点・FAQ・出典つきで解説。  
  **技術:** Python 生成スクリプト（`scripts/build_topics.py`、`scripts/topics_part*.py`）、静的 HTML、FAQ 構造化データ · **公開:** [digitalinfohub.net/techtopics](https://digitalinfohub.net/techtopics) · **コード:** [`scripts/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/scripts)

- **Pixel Palace と WebXR — ブラウザゲーム 13 本、没入型スペース 5 つ**  
  ブラウザですぐ遊べるアーケードゲームと、WebXR のルーム／VR ゲーム。  
  **技術:** JavaScript、Canvas、WebXR、PWA 対応ページ · **公開:** [digitalinfohub.net/games](https://digitalinfohub.net/games) と [digitalinfohub.net/vr](https://digitalinfohub.net/vr) · **コード:** [`games/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/games)、[`vrgames/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrgames)、[`vrexperiences/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrexperiences)

- **CoinCompass — マーケット情報**  
  暗号資産・株式のタイル、ルールベースのコンパス、ローソク足チャート、ルールベースの案内ボット。教育目的で、投資助言ではありません。  
  **技術:** JavaScript、Canvas／SVG、公開マーケットデータ · **公開:** [digitalinfohub.net/coincompass](https://digitalinfohub.net/coincompass) · **コード:** [`coincompass.html`](https://github.com/digitalinfohub/digitalinfohub/blob/main/coincompass.html)

- **Digi AI とコミュニティ**  
  サイト内の案内役 Digi と、アカウント不要で使える公開フィード・チャット。  
  **技術:** バニラ JavaScript、静的カタログ、D1／R2 を使うコミュニティ API Worker · **公開:** [digitalinfohub.net/digi](https://digitalinfohub.net/digi)、[コミュニティフィード](https://digitalinfohub.net/community/post)、[Hub Lounge](https://digitalinfohub.net/community/chat) · **コード:** [`assets/community.js`](https://github.com/digitalinfohub/digitalinfohub/blob/main/assets/community.js)、[`community-api/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/community-api)

## 現在取り組んでいること

Creative Studio 系アプリの拡充、Japan Desk ヘルパーの追加、日常ツールの拡充を進めています。静的で速く、無料のまま保つことを重視しながら、AI 支援開発の使い方も学び続けています。

## コラボレーション

プライバシー重視のブラウザツール、アクセシビリティや性能の改善、日本語／中国語／ドイツ語／韓国語の翻訳、出典のある技術ガイド、ブラウザゲームや WebXR の実験を歓迎します。

- セットアップと手順は [CONTRIBUTING.md](CONTRIBUTING.md) をご覧ください。
- セキュリティの報告は [SECURITY.md](SECURITY.md) から非公開でお願いします。
- ご連絡・アイデア: [services@digitalinfohub.net](mailto:services@digitalinfohub.net)

## AI について

コード、ガイド、記事、マーケティング文の下書きに AI を使う場合があります。ツール・ガイド・更新は公開前に人がテストと確認を行い、誤りが見つかれば修正します。サイト上でも [digitalinfohub.net/about](https://digitalinfohub.net/about#editorial) に記載しています。

## サポート

Digital Infohub は広告で運営され、誰でも無料で使えます。記事やツールがお役に立ったら、ホスティングと新しい制作を一回限りの寄付で応援できます:

**[PayPal で支援する →](https://www.paypal.com/ncp/payment/T7DTEU8HG54PJ)**（一回払い・定期課金なし・アカウント不要）

---

<a id="chinese"></a>
# 中文（简体）

## 关于我

我是 Ryan，一名设计师，也是 Digital Infohub 的创始人。2023 年我把它作为一个精选目录上线，后来在 AI 辅助工作流的帮助下，将它重建为手写代码的静态平台。我专注于开发无需账号、无需上传的免费浏览器工具、技术指南、游戏和 WebXR 空间。

## 技术栈

**Web：** HTML5、CSS3、原生 JavaScript（不使用前端框架）、响应式布局、深色与浅色主题  
**应用与平台：** 基于 Service Worker 和 Web App Manifest 的 PWA、WebXR、Canvas／SVG 客户端工具、核心页面可离线使用  
**构建与工具：** `scripts/` 中的 Python 3 标准库生成脚本（指南、文章、目录、站点地图、翻译）；OG 图片与素材生成脚本（`scripts/og_images.py`、`scripts/build_assets.py`、`scripts/fetch_blog_images.py`）需要 Pillow。GitHub Pages 通过 `CNAME` 中的自定义域名提供静态站点  
**社区：** 静态前端（`assets/community*.js`）与可选的 Worker API、D1 数据库／R2 存储（`community-api/`）  
**AI：** 使用 AI 辅助起草部分代码和文章，所有内容在发布前都经过人工测试与审核  
**设计：** 视觉设计、UI/UX 与手写前端代码

## 精选项目

- **浏览器工具箱 — 75 款免费工具**  
  面向文件、财务、文本、图片、音频、设计和学习的本地优先工具。文件类工具不会上传你的数据。  
  **技术：** HTML、CSS、JavaScript、Canvas、SVG、Web Workers · **在线体验：** [digitalinfohub.net/software](https://digitalinfohub.net/software) · **代码：** [`software/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/software)

- **Tech Topics — 39 篇通俗技术指南**  
  用要点、常见问题和来源讲解 AI、安全、芯片、云计算、量子、机器人、WebGPU、Wi-Fi 7、通行密钥等主题。  
  **技术：** Python 生成脚本（`scripts/build_topics.py`、`scripts/topics_part*.py`）、静态 HTML、FAQ 结构化数据 · **在线体验：** [digitalinfohub.net/techtopics](https://digitalinfohub.net/techtopics) · **代码：** [`scripts/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/scripts)

- **Pixel Palace 与 WebXR — 13 款浏览器游戏、5 个沉浸式空间**  
  即开即玩的街机游戏，以及可直接在浏览器运行的 WebXR 房间和 VR 游戏。  
  **技术：** JavaScript、Canvas、WebXR、PWA 页面 · **在线体验：** [digitalinfohub.net/games](https://digitalinfohub.net/games) 和 [digitalinfohub.net/vr](https://digitalinfohub.net/vr) · **代码：** [`games/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/games)、[`vrgames/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrgames)、[`vrexperiences/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/vrexperiences)

- **CoinCompass — 市场行情参考**  
  加密货币与股票行情卡片、基于规则的指南针、K 线图和规则问答助手。仅用于教育，不构成投资建议。  
  **技术：** JavaScript、Canvas／SVG、公开市场数据 · **在线体验：** [digitalinfohub.net/coincompass](https://digitalinfohub.net/coincompass) · **代码：** [`coincompass.html`](https://github.com/digitalinfohub/digitalinfohub/blob/main/coincompass.html)

- **Digi AI 与社区**  
  Digi 是站内向导；社区提供无需账号的公开动态和聊天室。  
  **技术：** 原生 JavaScript、静态目录数据、使用 D1／R2 的社区 API Worker · **在线体验：** [digitalinfohub.net/digi](https://digitalinfohub.net/digi)、[社区动态](https://digitalinfohub.net/community/post)、[Hub Lounge](https://digitalinfohub.net/community/chat) · **代码：** [`assets/community.js`](https://github.com/digitalinfohub/digitalinfohub/blob/main/assets/community.js)、[`community-api/`](https://github.com/digitalinfohub/digitalinfohub/tree/main/community-api)

## 当前在做的事

我正在扩展 Creative Studio 应用、增加 Japan Desk 助手，并补充更多日常工具，同时保持网站静态、快速和免费。我也在持续学习如何更好地使用 AI 辅助开发：更快构建、人工验证，并且不设付费墙或账号门槛。

## 合作

欢迎一起做隐私优先的浏览器工具、无障碍与性能改进、日语／中文／德语／韩语翻译、有可靠来源的技术指南，以及浏览器游戏或 WebXR 实验。

- 安装、构建与提交步骤见 [CONTRIBUTING.md](CONTRIBUTING.md)。
- 安全问题请按 [SECURITY.md](SECURITY.md) 私下报告。
- 联系与想法交流：[services@digitalinfohub.net](mailto:services@digitalinfohub.net)

## AI 说明

我们可能使用 AI 协助起草代码、指南、文章和推广文案。所有工具、指南和更新在发布前都经过人工测试与审核，发现错误会及时修正。网站上也已在 [digitalinfohub.net/about](https://digitalinfohub.net/about#editorial) 说明。

## 支持

Digital Infohub 通过广告维持运营，免费向所有人开放。如果某个指南或工具帮到了你，可以用一次性捐助支持托管与后续开发：

**[通过 PayPal 支持 →](https://www.paypal.com/ncp/payment/T7DTEU8HG54PJ)**（一次性付款，无需订阅或账号）

---

<a id="project-docs"></a>
# Project docs & local setup

| Document | What it covers |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Local preview, build and check commands, adding tools/guides/posts, pull-request rules |
| [SECURITY.md](SECURITY.md) | Private vulnerability reporting and safe-testing scope |
| [LICENSE](LICENSE) | GNU AGPL-3.0 — code and original content |
| [AUDIT_REPORT.md](AUDIT_REPORT.md) | Full-site audit: mobile check, assets, performance, ads, community, SEO and remaining work |
| [AGENTS.md](AGENTS.md) | Rules for automated/agent edits and the generated-content workflow |
| [CHANGELOG_AGENT.md](CHANGELOG_AGENT.md) | Internal log of shipped changes |

**Quick start (no install for preview and checks):**

```bash
git clone https://github.com/digitalinfohub/digitalinfohub.git
cd digitalinfohub
python3 scripts/preview_server.py 3000   # http://localhost:3000
python3 scripts/audit_site.py            # page/metadata checks; expect "pages=196 issues=0"
```

Most scripts use only the Python standard library. Only the image builders (`scripts/og_images.py`, `scripts/build_assets.py`, `scripts/fetch_blog_images.py`) need Pillow.

**Repository map:**

- Top-level `.html` pages: hubs, guides (generated from `scripts/topics_part*.py`) and legacy root tools.
- `software/` — 65 tool pages; `games/`, `vrgames/`, `vrexperiences/` — games and WebXR spaces.
- `post/` — blog posts generated by `scripts/build_post.py` from `_posts/*.json`; `community/` — feed and chat pages.
- `assets/` — shared CSS/JS, icons, images, `assets/og/` social cards and `assets/i18n/` translations (homepage language packs load on demand).
- `scripts/` — Python 3 generators and `audit_site.py`; `sw.js` — service worker cache and version; `ads.txt` — authorised ad sellers.

**Do not hand-edit generated files.** Edit `scripts/topics_part*.py` for guides and `_posts/<slug>.json` for posts, then rebuild. Bump the relevant `?v=` query and `sw.js` `VERSION` when a shared asset changes. Deploys are static from `main` via GitHub Pages and the `CNAME` domain; no host build step is required.
