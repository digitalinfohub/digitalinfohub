#!/usr/bin/env python3
"""Normalise every public page: shared chrome, SEO head, related links.

Usage:
  python3 scripts/apply_site.py           # update all pages
  python3 scripts/apply_site.py blog.html # update one file

Topic guides, techtopics.html and /post/* are produced by their own builders.
Their article content stays with those builders, but this pass keeps their
shared chrome, head and related links in sync without rebuilding the copy.
"""
import json
import re
import sys
from datetime import datetime
from html import unescape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

from chrome import SITE, explore_html, footer_html, header_html, script_tag, sponsor_html  # noqa: E402
from images import (  # noqa: E402
    TOPIC_IMAGES,
    ambient_html,
    gallery_html,
    image_alt,
    image_key_for,
    share_url,
)

ROOT = Path(__file__).resolve().parent.parent

PAGE_META = {
    "community/index.html": {
        "kind": "community", "type": "website",
        "title": "Community — Feed and Live Chat | Digital Infohub",
        "desc": "Talk tech on Digital Infohub: read the community feed, react and reply without an account, or join the Hub Lounge live chat. Free, no paywall.",
        "keywords": "digital infohub community, tech community, tech chat, live chat, share tech tips",
        "share_title": "Talk tech with people who build",
        "share_desc": "Two ways into the Digital Infohub community: the feed and the Hub Lounge live chat. No account, no paywall, no noise.",
    },
    "community/chat.html": {
        "kind": "community", "type": "website",
        "title": "Hub Lounge Chat — Five Community Rooms | Digital Infohub",
        "desc": "Join the Digital Infohub community chat: General, AI & Tech, Tools, Markets and Games/VR rooms. Shared with every visitor, no account needed.",
        "keywords": "community chat, tech chat room, live tech chat, digital infohub lounge, no signup chat",
        "share_title": "Hub Lounge — five rooms, no account needed",
        "share_desc": "General, AI & Tech, Tools & Workflows, Markets and Games & 3D/VR. Pick a room and talk tech with people who build.",
    },
    "community/post.html": {
        "kind": "community", "type": "website",
        "title": "Community Posts — Share a Tip, Question or Project | Digital Infohub",
        "desc": "Post a short tip, question or project to the Digital Infohub community feed. Replies, topic tags, images and video, no account and no tracking.",
        "keywords": "community posts, tech questions, share a project, tech tips, digital infohub feed",
        "share_title": "Share a tip, a question or a project",
        "share_desc": "The Digital Infohub community feed: read what people are building, react and reply without an account.",
    },
    "techtopics.html": {
        "kind": "techtopics", "type": "website",
        "title": "Tech Topics: Clear Guides to AI, Cloud and More",
        "desc": "35+ clear guides to AI, cloud, security, quantum, robotics and the technology shaping business — no jargon, no hype.",
        "keywords": "tech topics, technology guides, what is AI, cloud computing, cybersecurity, quantum computing, robotics",
    },
    "blog.html": {
        "kind": "blog", "type": "website",
        "title": "Blog: Tech, Money, Creativity & Life | Digital Infohub",
    },
    "software.html": {
        "kind": "software", "type": "website",
        "title": "Free Browser Software — Creative Studio & AI Tools | Digital Infohub",
        "desc": "60+ free browser tools, now with a Creative Studio: music makers, MIDI sequencer, drum machine, photo editor, animation studio, pixel art, AI assistants and everyday utilities. No signup or install.",
        "keywords": "free online tools, creative studio, music maker, midi sequencer, photo editor, animation software, pixel art, ai assistant, browser tools",
    },
    "techproducts.html": {
        "kind": "techproducts", "type": "website",
        "title": "Best Tech Products & Gadget Guides | Digital Infohub",
        "desc": "Practical buying guides for laptops, phones, audio, wearables and productivity hardware, chosen for professionals and small teams.",
        "keywords": "tech products, gadget reviews, buying guide, laptops, phones, wearables",
    },
    "shop.html": {
        "kind": "shop", "type": "website",
        "title": "Shop — Software, Tech Products, Book, Merch & Services | Digital Infohub",
        "desc": "The Digital Infohub shop hub: software downloads on Gumroad, curated tech products, the My First Tech Coloring Book on Amazon UK, official Spreadshop merch, TikTok Shop picks and paid services.",
        "keywords": "digital infohub shop, software downloads, tech products, My First Tech Coloring Book, Amazon UK, Spreadshop merch, TikTok Shop, paid services, TradePattern, Paw & Path, Gumroad",
    },
    "games.html": {
        "kind": "games", "type": "website",
        "title": "Free Browser Games — Pixel Palace Arcade | Digital Infohub",
        "desc": "Play thirteen free arcade games in your browser: Block Defender, Neon Horizon, Signal Shift, Snake, 2048, Pong and more. No downloads, works on mobile.",
        "keywords": "free browser games, online arcade, snake game, 2048, pong, typing game, signal shift",
    },
    "regex-tester.html": {
        "kind": "software-detail", "type": "website",
        "title": "Regex Tester — Live Match, Groups & Plain-English Explainer | Digital Infohub",
        "desc": "Test a regular expression as you type: live match highlighting, capture groups, a replacement preview and a plain-English explanation of every token. Runs in your browser, no signup.",
        "keywords": "regex tester, regular expression tester, regex explainer, online regex, capture groups, javascript regex, regex cheat sheet",
    },
    "contrast-checker.html": {
        "kind": "software-detail", "type": "website",
        "title": "Color Palette & WCAG Contrast Checker | Digital Infohub",
        "desc": "Build a five-colour palette with colour harmonies, then check WCAG 2.1 contrast ratios for text and UI components. Copy HEX, CSS variables and accessible fixes — free and client-side.",
        "keywords": "contrast checker, WCAG contrast checker, color palette generator, accessible colors, hex color picker, WCAG AA AAA, CSS variables",
    },
    "compound-interest.html": {
        "kind": "software-detail", "type": "website",
        "title": "Compound Interest Calculator — Visualise Savings Growth | Digital Infohub",
        "desc": "See how savings grow with compound interest. Enter a starting amount, monthly contribution, rate and years to get a growth chart, year-by-year table, effective annual rate and CSV export. Free and client-side.",
        "keywords": "compound interest calculator, savings growth calculator, investment growth chart, monthly contribution calculator, APY calculator, future value",
    },
    "barcode-generator.html": {
        "kind": "software-detail", "type": "website",
        "title": "Barcode Generator — Free Code 128 & EAN-13 Maker | Digital Infohub",
        "desc": "Generate Code 128 and EAN-13 barcodes in your browser. Live SVG preview, automatic checksum and check digit, printable SVG and PNG downloads. Free, private and no signup.",
        "keywords": "barcode generator, code 128 generator, ean-13 generator, ean13 barcode, free barcode maker, svg barcode, png barcode, gtin check digit",
    },
    "focus-flow.html": {
        "kind": "software-detail", "type": "website",
        "title": "FocusFlow — Free Pomodoro Timer, Tasks & Focus Stats | Digital Infohub",
        "desc": "A free Pomodoro timer with a daily task list, focus streaks and session statistics. Customisable work and break lengths, sound alerts and local saving — no signup.",
        "keywords": "pomodoro timer, focus timer, task list, productivity app, study timer, focus statistics",
    },
    "filekit.html": {
        "kind": "software-detail", "type": "website",
        "title": "Local FileKit — Resize, Convert & Compress Images Privately | Digital Infohub",
        "desc": "A free browser image toolkit: resize, convert between JPG, PNG and WebP, compress files and remove metadata. Batch friendly and fully local — images never leave your device.",
        "keywords": "image resizer, image converter, image compressor, remove metadata, batch resize, private image tool",
    },
    "daily-desk.html": {
        "kind": "software-detail", "type": "website",
        "title": "DailyDesk — Free Daily Planner, Notes & Deadlines | Digital Infohub",
        "desc": "A lightweight daily workspace: plan tasks, set priorities and deadlines, keep a note for the day and export the list. Private, local and free — no account needed.",
        "keywords": "daily planner, task planner, prioritise tasks, deadline tracker, daily notes, export task list",
    },
    "signal-shift.html": {
        "kind": "games", "type": "website",
        "title": "Signal Shift — Free Network Puzzle Game | Digital Infohub",
        "desc": "Signal Shift is a free browser logic puzzle: rotate network tiles until the signal reaches the other side. Five levels, hints, move and time tracking, touch and keyboard controls.",
        "keywords": "signal shift, network puzzle, logic puzzle game, free browser puzzle, tile rotation game",
    },
    "vrgames.html": {
        "kind": "games", "type": "website",
        "title": "VR Games — Free WebXR Arcade for Headset, Desktop or Phone | Digital Infohub",
        "desc": "Play free VR games in your browser: Neon Breach, Town Square Tycoon and Poltergust Manor. VR, desktop and touch — no install.",
        "keywords": "vr games, free vr games, webxr games, browser vr, vr shooter, vr tycoon game, play vr without headset",
    },
    "vr.html": {
        "kind": "games", "type": "website",
        "title": "VR Hub — WebXR Games & Walk-In Experiences | Digital Infohub",
        "desc": "Every VR thing on Digital Infohub in one place: three WebXR games with VR, desktop and touch controls, plus Artify Space and Neon Gallery, two walk-in 3D spaces. Headset, desktop or phone — no install, no signup.",
        "keywords": "vr hub, webxr games, vr experiences, browser vr, ar games, virtual art museum, neon gallery, play vr without headset",
    },
    "vrexperiences.html": {
        "kind": "games", "type": "website",
        "title": "3D & VR Experiences — Browser WebXR Spaces | Digital Infohub",
        "desc": "Explore two free 3D experiences in your browser: Artify Space, a walk-in art museum with 14 artworks, and Neon Gallery, six glowing light pieces around a floating core. Headset, desktop or phone — no install, no signup.",
        "keywords": "vr experiences, webxr experiences, virtual art museum, 3d art gallery, walk-in vr, artify space, neon gallery, play vr without headset",
    },
    "app.html": {
        "kind": "app", "type": "website",
        "title": "Install Digital Infohub — Home-Screen App, QR Code & Chrome Extension",
        "desc": "Install Digital Infohub free: full-screen home-screen app, offline pages, QR code and three-step instructions for iPhone, Android and desktop, plus the Chrome extension.",
        "keywords": "install digital infohub, web app, add to home screen, pwa, qr code, chrome extension",
    },
    "extension.html": {
        "kind": "app", "type": "website",
        "title": "Digital Infohub Chrome Extension — News, Markets & Tools in Your Toolbar",
        "desc": "The free Digital Infohub Chrome extension: live web and news search, markets, weather and trending tech in a compact popup. No account, under 5 KiB, no data sold.",
        "keywords": "digital infohub extension, chrome extension, tech news extension, market ticker extension, weather popup",
    },
    "subscribe.html": {
        "kind": "subscribe", "type": "website",
        "title": "Subscribe — Weekly Tech Intelligence | Digital Infohub",
        "desc": "Get one email a week with the AI, market and software stories that matter. Free, no spam, unsubscribe anytime.",
        "keywords": "tech newsletter, AI newsletter, technology updates, digital infohub newsletter",
    },
    "about.html": {
        "kind": "about", "type": "website",
        "title": "About Digital Infohub — free tools, guides and community",
        "desc": "Digital Infohub is a free, independent hub where everyday things — an invoice, photographs, a melody, a trip, a question — get a working digital counterpart in the browser. No account, nothing installed.",
        "keywords": "about digital infohub, free browser tools, independent tech publication, community, digital playground",
    },
    "services.html": {
        "kind": "services", "type": "website",
        "title": "Services & Pricing — Landing Pages, Blog Features & Design | Digital Infohub",
        "desc": "Business and project landing pages for a permanent £2.99 (was £20), the Limited-Time £1.99 Blog Promotion (was £10), graphic design from £20, social media from £10/month and homepage advertising for £100/year — plus free tools for everyone.",
        "keywords": "landing page price, business page on digital infohub, new project page, example business page, blog promotion, £1.99 blog promotion, graphic design pricing, social media marketing, advertise on tech site, digital infohub services",
    },
    "business.html": {
        "kind": "services", "type": "website",
        "title": "Example Business Landing Page — Harbour & Pine (Sample) | Digital Infohub",
        "desc": "A live example of a business landing page on Digital Infohub: a sample coffee roaster page with dummy logos, dummy text, products and contact details. Business and project landing pages cost a permanent £2.99 (was £20).",
        "keywords": "example business landing page, business page example, landing page sample, digital infohub business page, business page on digital infohub, landing page £2.99",
    },
    "tabikumi.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "たび組｜海外旅行プランナー（円建て予算・為替・航空券・持ち物）",
        "desc": "日本人のための無料・海外旅行プランナー。円建て予算、円安チェック、航空券の目安、ホテル相場、現地物価、持ち物チェックリスト、ルールベースAI「ミチ」。英語圏8か国対応。",
        "keywords": "海外旅行 計画, 旅行 予算 計算, 円安 旅行, 為替, 航空券 価格 目安, ホテル 相場, 持ち物 チェックリスト, tabikumi",
    },
    "tedori.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "手取り計算｜年収から社会保険料・税金を引いた手取りを計算",
        "desc": "年収・年齢・扶養人数から社会保険料、所得税、住民税を計算し、月々の手取り額と手取り率をその場で概算。控除の内訳も表示。無料・登録不要。",
        "keywords": "手取り計算, 手取り 年収, 社会保険料 計算, 所得税 計算, 住民税, 給与 手取り, 年収500万 手取り",
    },
    "furusato.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "ふるさと納税 限度額シミュレーター｜年収から寄付の上限を計算",
        "desc": "年収と家族構成から、ふるさと納税で自己負担2,000円に収まる寄付の上限額を計算。所得税・住民税の控除内訳とワンストップ特例の条件も確認できます。",
        "keywords": "ふるさと納税 限度額, ふるさと納税 計算, 寄付 上限, ワンストップ特例, 住民税 控除",
    },
    "rirekisho.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "履歴書メーカー｜JIS様式を入力してそのまま印刷・PDF保存",
        "desc": "氏名・学歴・職歴・志望動機を入力するだけでJIS様式の履歴書を作成。印刷・PDF保存・テキスト保存に対応し、志望動機のたたき台も作れます。無料。",
        "keywords": "履歴書 作成, 履歴書 テンプレート, 志望動機, 職務経歴書, 履歴書 PDF, 転職 書類",
    },
    "seikyusho.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "請求書メーカー｜インボイス制度・消費税・源泉徴収に対応",
        "desc": "適格請求書の登録番号、消費税10%・8%、源泉徴収まで対応した請求書をブラウザで作成。印刷・PDF保存・テキストコピー。フリーランス向け、無料。",
        "keywords": "請求書 作成, 請求書 テンプレート, インボイス 登録番号, 消費税 請求書, 源泉徴収, フリーランス 請求書",
    },
    "kakutei.html": {
        "kind": "software-detail", "type": "website", "lang": "ja",
        "title": "確定申告チェックリスト｜必要書類・期限を30秒で診断",
        "desc": "給与・副業・フリーランス・不動産などの収入を選ぶだけで、確定申告が必要か、必要な書類、経費の考え方、期限までの流れを整理します。無料。",
        "keywords": "確定申告 必要書類, 確定申告 チェックリスト, 副業 確定申告, 20万円 ルール, 経費, 確定申告 期限",
    },
    "invoice.html": {
        "kind": "software-detail", "type": "website",
        "title": "Free Invoice Generator — Tax, Discounts & Print | Digital Infohub",
        "desc": "Create a clean freelance invoice in your browser: line items, VAT/GST or sales tax, discounts, notes and payment terms. Print or save as PDF, no signup.",
        "keywords": "invoice generator, free invoice template, freelance invoice, VAT invoice, printable invoice, invoice PDF",
    },
    "loan.html": {
        "kind": "software-detail", "type": "website",
        "title": "Loan & Mortgage Calculator — Monthly Payment & Schedule",
        "desc": "Work out the monthly payment on a loan or mortgage, see total interest, and compare the effect of extra payments with a full amortisation schedule and CSV export.",
        "keywords": "loan calculator, mortgage calculator, monthly payment, amortization schedule, extra payment, interest calculator",
    },
    "timezone.html": {
        "kind": "software-detail", "type": "website",
        "title": "Meeting Planner Across Time Zones — Find an Hour That Works",
        "desc": "Compare working hours across cities in one grid, spot the overlap instantly and copy a meeting time that everyone can attend. Daylight saving handled automatically.",
        "keywords": "time zone meeting planner, world clock, meeting scheduler, time zone converter, remote team meeting",
    },
    "resume.html": {
        "kind": "software-detail", "type": "website",
        "title": "Free Résumé Builder — ATS-Friendly CV, Print or PDF",
        "desc": "Build a clean, ATS-friendly résumé in the browser: summary, experience with measurable results, education and skills. Live preview, print to PDF, plain-text export.",
        "keywords": "resume builder, free CV maker, ATS resume, printable resume, resume template, CV PDF",
    },
    "seo-preview.html": {
        "kind": "software-detail", "type": "website",
        "title": "SEO & Social Preview — Check Title, Description and OG Card",
        "desc": "See how a page will look in Google and on social before publishing. Live SERP preview, pixel and length checks, Open Graph card, copy-ready meta tags and JSON-LD.",
        "keywords": "seo preview, google serp preview, og card checker, meta description length, open graph generator, json-ld generator",
    },
    "ascii-art.html": {
        "kind": "software-detail", "type": "website",
        "title": "Image to ASCII Art Converter — Free Browser Tool | Digital Infohub",
        "desc": "Convert any photo into ASCII art in your browser. Adjust width, character set and contrast, then copy or download the text. Nothing is uploaded.",
        "keywords": "image to ascii, ascii art generator, photo to text art, free browser tool",
    },
    "color-picker.html": {
        "kind": "software-detail", "type": "website",
        "title": "Hex Colour Picker — Shades, Harmonies & Contrast | Digital Infohub",
        "desc": "Pick a colour and copy HEX, RGB, HSL or CMYK in one click. Explore shades, tints, harmonies and WCAG contrast. Free and offline.",
        "keywords": "hex color picker, color converter, rgb to hex, hsl converter, contrast checker",
    },
    "task-timer.html": {
        "kind": "software-detail", "type": "website",
        "title": "Task Timer — Time-Box Your Work | Digital Infohub",
        "desc": "Give each task a time box, start a countdown and get a sound when it ends. Saves on your device and works offline.",
        "keywords": "task timer, countdown timer, time boxing, focus timer, free productivity tool",
    },
    "todo.html": {
        "kind": "software-detail", "type": "website",
        "title": "To-Do List App — Private and Instant | Digital Infohub",
        "desc": "A fast to-do list that saves in your browser. Add, complete, filter and clear tasks with no account or sync.",
        "keywords": "to do list, todo app, task list, free checklist, private todo",
    },
    "webp-to-png.html": {
        "kind": "software-detail", "type": "website",
        "title": "WebP to PNG Converter — Batch and Private | Digital Infohub",
        "desc": "Convert WebP images to PNG in your browser. Batch conversion, previews and downloads without uploading a file.",
        "keywords": "webp to png, convert webp, image converter, batch image conversion, free browser tool",
    },
    "qr-code-generator.html": {
        "kind": "software-detail", "type": "website",
        "title": "QR Code Generator — Free PNG Download | Digital Infohub",
        "desc": "Create a QR code for any link or text, choose size and error correction, then download a sharp PNG. No signup.",
        "keywords": "qr code generator, free qr code, qr code png, url qr code, make qr code",
    },
    "calendar.html": {
        "kind": "software-detail", "type": "website",
        "title": "Calendar App — Private Month Planner | Digital Infohub",
        "desc": "A clean calendar that runs in your browser. Add events to any day, browse months and keep everything saved locally.",
        "keywords": "calendar app, online calendar, month planner, event planner, private calendar",
    },
    "spectrogram-studio.html": {
        "kind": "software-detail", "type": "website",
        "title": "Spectrogram Music Maker — Draw Sound, Export WAV | Digital Infohub",
        "desc": "Paint on a spectrogram and hear it become sound — or upload a track and trace its spectrum. A free browser music maker: draw tones, snap to a scale, loop the pattern and export a WAV. The microphone is optional.",
        "keywords": "spectrogram music maker, draw sound, browser synth, music visualiser, audio spectrum editor, upload audio spectrogram, trace a song, free music software, wav export",
    },
    "midi-sequencer.html": {
        "kind": "software-detail", "type": "website",
        "title": "MIDI Sequencer — Free Online Piano Roll & MIDI Export | Digital Infohub",
        "desc": "Write a melody on a piano roll in your browser, import a .mid from any DAW, loop it with a synth, then download a real .mid file you can open in GarageBand, FL Studio, Ableton or Logic. No signup.",
        "keywords": "midi sequencer, online piano roll, midi export, free midi editor, browser daw, make midi file, melody maker",
    },
    "drum-machine.html": {
        "kind": "software-detail", "type": "website",
        "title": "Drum Machine — Free 16-Step Beat Maker & WAV Export | Digital Infohub",
        "desc": "Program a beat on an 8-track, 16-step drum machine in your browser. Use the built-in synth voices or load your own WAV samples. Loop it, swing it and export the beat as a WAV.",
        "keywords": "drum machine, beat maker, 16 step sequencer, free drum machine online, trap beat maker, wav export, swing",
    },
    "synth-lab.html": {
        "kind": "software-detail", "type": "website",
        "title": "Synth Lab — Free Browser Synthesizer with WAV Export | Digital Infohub",
        "desc": "A playable two-oscillator synthesizer in your browser: filter, ADSR envelope, LFO, presets and a piano keyboard you can play with your computer keys. Record a phrase and export a WAV.",
        "keywords": "free synthesizer, browser synth, online synth, adsr envelope, virtual piano, synth presets, record wav",
    },
    "chord-finder.html": {
        "kind": "software-detail", "type": "website",
        "title": "Chord Finder — Free Piano Chord Tool & Reverse Lookup | Digital Infohub",
        "desc": "Find any piano chord instantly: pick a root and a chord type to see the notes, intervals and keyboard shape, then hear it. Click the keys to name a chord, or load an audio file and get the progression.",
        "keywords": "chord finder, piano chords, chord lookup, reverse chord finder, music theory tool, chord intervals, free chord tool",
    },
    "layershop.html": {
        "kind": "software-detail", "type": "website",
        "title": "LayerShop — Free Photoshop-Style Photo Editor in Your Browser | Digital Infohub",
        "desc": "A real layer-based photo editor that runs in your browser: brushes, shapes, text, blend modes, opacity, filters and adjustments, undo history and PNG export. No install and no upload.",
        "keywords": "photoshop alternative, free photo editor, layer editor online, browser image editor, blend modes, png export, photo editing software",
    },
    "animate-studio.html": {
        "kind": "software-detail", "type": "website",
        "title": "Animate Studio — Free Frame-by-Frame Animation Maker | Digital Infohub",
        "desc": "Animate in your browser: layers, frames, onion skin, playback and drawing tools. Export an animated WebM or a sprite sheet PNG. A free browser alternative for frame-by-frame motion.",
        "keywords": "animation maker, frame by frame animation, adobe animate alternative, free animation software, onion skin, sprite sheet export",
    },
    "pixel-studio.html": {
        "kind": "software-detail", "type": "website",
        "title": "Pixel Studio — Free Pixel Art & Sprite Editor | Digital Infohub",
        "desc": "Draw pixel art in your browser with a snapping grid, mirror mode, palette, bucket fill and PNG export at 1× or 8×. A free sprite editor for game art, avatars and icons.",
        "keywords": "pixel art editor, sprite editor, free pixel art maker, game art tool, 16x16 sprite, pixel art software",
    },
    "gradient-studio.html": {
        "kind": "software-detail", "type": "website",
        "title": "Gradient Studio — CSS Gradient Maker & Palette Generator | Digital Infohub",
        "desc": "Build a CSS gradient with three colour stops, any angle, linear or radial, then copy the CSS or download a 1200×630 PNG. Generate complementary, analogous and triadic palettes from one colour.",
        "keywords": "css gradient generator, gradient maker, colour palette generator, linear gradient, radial gradient, hex palette, css background",
    },
    "icon-forge.html": {
        "kind": "software-detail", "type": "website",
        "title": "Icon Forge — Free Favicon & App Icon Generator | Digital Infohub",
        "desc": "Turn an image, emoji or letter into a complete icon set: 16, 32, 180, 192 and 512 pixels, ready for a favicon, Apple touch icon and web app manifest. Download them all in one click.",
        "keywords": "favicon generator, app icon maker, apple touch icon, pwa icons, free favicon, icon set generator",
    },
    "image-compressor.html": {
        "kind": "software-detail", "type": "website",
        "title": "Image Compressor — Shrink JPG, PNG & WebP Locally | Digital Infohub",
        "desc": "Compress images without uploading them. Choose quality, format and maximum width, then compare file sizes and download the smaller version. Batch friendly and free.",
        "keywords": "image compressor, compress jpg, compress png, webp converter, reduce image size, free image optimiser, batch compressor",
    },
    "pdf-toolbox.html": {
        "kind": "software-detail", "type": "website",
        "title": "PDF Toolbox — Merge, Split & Compress PDFs Free | Digital Infohub",
        "desc": "Merge several PDFs into one, split a PDF into pages or ranges, and genuinely shrink large PDFs by re-encoding them — all in your browser, with no upload and no signup.",
        "keywords": "pdf merge, split pdf, compress pdf, combine pdf files, pdf tools online, free pdf editor, reduce pdf size, pdf page extractor",
    },
    "screen-recorder.html": {
        "kind": "software-detail", "type": "website",
        "title": "Screen Recorder — Record Screen or Camera in Browser | Digital Infohub",
        "desc": "Record your screen, a window, a tab or your camera without installing anything. Optional microphone, live timer and a WebM download when you stop. Nothing is uploaded.",
        "keywords": "screen recorder, record screen online, browser screen capture, webcam recorder, free screen recording, webm download",
    },
    "text-to-speech.html": {
        "kind": "software-detail", "type": "website",
        "title": "Text to Speech — Free Browser Reader with Natural Voices | Digital Infohub",
        "desc": "Turn any text into speech with your device's built-in voices. Choose voice, speed and pitch, then listen while the words highlight. Free, private and works offline once loaded.",
        "keywords": "text to speech, free tts, read aloud online, speech synthesis, voice reader, natural voices, screen reader",
    },
    "word-counter.html": {
        "kind": "software-detail", "type": "website",
        "title": "Word Counter — Characters, Reading Time & Keyword Density | Digital Infohub",
        "desc": "Paste an article and get live word and character counts, reading and speaking time, keyword density, sentence length and a Flesch readability score. Private, instant, no signup.",
        "keywords": "word counter, character counter, keyword density, reading time calculator, flesch reading ease, word count tool, readability checker",
    },
    "typing-test.html": {
        "kind": "software-detail", "type": "website",
        "title": "Typing Speed Test — Free WPM & Accuracy Check | Digital Infohub",
        "desc": "Test your typing speed in 15, 30 or 60 seconds. Live highlighting, words-per-minute, accuracy and a per-character error count. Free, no signup, works on any keyboard.",
        "keywords": "typing test, wpm test, typing speed test, free typing practice, words per minute, accuracy test, keyboard speed",
    },
    "contact.html": {
        "kind": "services", "type": "website",
        "title": "Contact Digital Infohub | Enquiries and Support",
        "desc": "Contact Digital Infohub about landing pages, design, social media, blog features, advertising or a free tool. Email services@digitalinfohub.net directly — no contact form.",
        "keywords": "contact digital infohub, tech support, advertising enquiry, landing page enquiry",
    },
    "advertise.html": {
        "kind": "advertise", "type": "website",
        "title": "Advertise on Digital Infohub | Reach Tech Professionals",
        "desc": "Put your product in front of developers, founders and technology decision-makers with clear, respectful advertising.",
        "keywords": "advertise, tech audience, developer marketing, digital infohub advertising",
    },
    "coincompass.html": {
        "kind": "coincompass", "type": "website",
        "title": "CoinCompass — Live Crypto & Stock Prices | Digital Infohub",
        "desc": "Live crypto and stock prices with clean trend graphs, a simple monthly money check and somewhere useful to go next. No signup.",
        "keywords": "crypto tracker, stock prices, bitcoin price, market tracker, coincompass",
    },
    "privacy-policy.html": {
        "kind": "privacy", "type": "website",
        "title": "Privacy Policy | Digital Infohub",
        "desc": "How Digital Infohub handles data, cookies, advertising and analytics.",
        "keywords": "privacy policy, digital infohub privacy, cookies",
    },
    "terms.html": {
        "kind": "privacy", "type": "website",
        "title": "Terms of Use | Digital Infohub",
        "desc": "The simple terms for using Digital Infohub's free tools, guides, games and community pages.",
        "keywords": "terms of use, digital infohub terms, website terms",
    },
    "news.html": {
        "kind": "news", "type": "website",
        "title": "World News, Science, Business & Tech News | Digital Infohub",
        "desc": "Live world, science, business, culture and technology headlines from BBC, The Guardian and TechCrunch, kept in separate desks and updated through the day.",
        "keywords": "world news, science news, business news, culture news, tech news, live headlines, AI news, Digital Infohub",
        "share_title": "World, science, business, culture and tech news, in their own lanes",
        "share_desc": "Live world, science, business, culture and technology headlines, kept in separate desks and updated through the day.",
        "image": "https://digitalinfohub.net/assets/og/news.jpg",
        "image_alt": "World News, Science, Business and Tech News — Digital Infohub",
    },
    "quiz.html": {
        "kind": "quiz", "type": "website",
        "title": "Tech Quiz: Test Your AI, Security and Cloud Knowledge",
        "desc": "Take six quick technology quizzes on AI, cybersecurity, cloud, blockchain, quantum and IoT. Get a grade for every topic and see what to learn next.",
        "keywords": "tech quiz, AI quiz, cybersecurity quiz, cloud computing quiz, blockchain quiz, technology test",
        "share_title": "How well do you actually know tech?",
        "share_desc": "Six quick quizzes on AI, security, cloud, blockchain, quantum and IoT. Get a grade for every topic and a guide for what to learn next.",
    },
    "expense-tracker.html": {
        "kind": "tool", "type": "website",
        "title": "Free Expense Tracker | Digital Infohub",
        "desc": "Track spending in your browser with a fast, private expense tracker. No account required.",
        "keywords": "expense tracker, free budget tool, spending tracker",
    },
    "pomodoro.html": {
        "kind": "tool", "type": "website",
        "title": "Free Pomodoro Timer | Digital Infohub",
        "desc": "A clean Pomodoro timer for focused work and better breaks. Runs entirely in your browser.",
        "keywords": "pomodoro timer, focus timer, productivity tool",
    },
}

TOOL_TITLES = {
    "tool-calendar.html": ("Calendar App", "Plan your week with a fast, private calendar that runs in your browser."),
    "tool-expense-tracker.html": ("Simple Expense Tracker", "Log spending by category and see monthly totals in a private browser tool."),
    "tool-json-formatter.html": ("JSON Formatter", "Format, validate and beautify JSON instantly in your browser."),
    "tool-markdown-editor.html": ("Markdown Editor", "Write Markdown with a live preview and export clean HTML."),
    "tool-password-generator.html": ("Password Generator", "Create strong, unique passwords with one click."),
    "tool-pomodoro.html": ("Simple Pomodoro Timer", "Run a focus timer with work and break lengths you choose."),
    "tool-qr-generator.html": ("QR Code Generator", "Create and download QR codes instantly, free and private."),
    "tool-quick-notes.html": ("Quick Notes", "Auto-saving notes that live in your browser, no account needed."),
    "tool-task-manager.html": ("Task Manager", "Organise your to-do list with a fast, offline-friendly task manager."),
    "tool-unit-converter.html": ("Unit Converter", "Convert length, weight, temperature and more in one place."),
}


def strip_injected(html: str) -> str:
    for start, end in [
        ("<!-- DIH:HEAD -->", "<!-- /DIH:HEAD -->"),
        ("<!-- DIH:GALLERY -->", "<!-- /DIH:GALLERY -->"),
        ("<!-- DIH:AMBIENT -->", "<!-- /DIH:AMBIENT -->"),
        ("<!-- DIH:HEADER -->", "<!-- /DIH:HEADER -->"),
        ("<!-- DIH:EXPLORE -->", "<!-- /DIH:EXPLORE -->"),
        ("<!-- DIH:SPONSOR -->", "<!-- /DIH:SPONSOR -->"),
        ("<!-- DIH:FOOTER -->", "<!-- /DIH:FOOTER -->"),
    ]:
        html = re.sub(re.escape(start) + r".*?" + re.escape(end) + r"\n?", "", html, flags=re.S)
    # Stale sponsor cards from older shells (with or without the old marker).
    html = re.sub(r'[ \t]*<!-- DIH:BOTTOM-AD -->\n?', "", html)
    html = re.sub(r'[ \t]*<section class="dih-sponsor"[^>]*>.*?</section>\n?', "", html, flags=re.S)
    html = re.sub(r'<script src="/assets/site\.js" defer></script>\n?', "", html)
    return html


FALLBACK_DATE = "2026-12-04"
# Publication dates that must survive a sitemap rebuild: the three articles
# published on 9 December 2026 are dated from the source, not from the day the
# builder happened to run.
POST_DATES = {
    "post/nano-banana-3-precision-image-editing": "2026-12-09",
    "post/ai-agents-moving-into-everyday-work": "2026-12-09",
    "post/google-mit-quantum-computer-encryption": "2026-12-09",
    "post/local-first-software-browser-tools": "2026-12-15",
    "post/practical-creator-workflows-catpin-headquarters": "2026-12-20",
    "post/how-to-do-a-push-up-month": "2026-12-24",
    "post/zenvy-screen-time-app-for-families": "2026-12-28",
    "post/key4games-what-to-know-before-you-buy": "2026-12-28",
    "post/orlo-document-reminder-app": "2026-12-28",
    "post/montappli-small-web-apps": "2026-12-29",
    "post/tiny-tummies-baby-tracker-app": "2026-12-29",
    "post/wanderly-travel-esim": "2026-12-30",
    "post/rewarx-ai-product-photography": "2026-12-30",
    "post/mealwright-meal-planner": "2026-12-31",
}
_SITEMAP_DATES = None


def sitemap_dates():
    """URL -> lastmod, read once from sitemap.xml.

    The sitemap already carries the date each page was last meaningfully changed
    (build_topics.py keeps those dates across rebuilds). Reusing them keeps the
    visible "Last updated" line and the JSON-LD dateModified honest instead of
    stamping every page with today.
    """
    global _SITEMAP_DATES
    if _SITEMAP_DATES is None:
        _SITEMAP_DATES = {}
        path = ROOT / "sitemap.xml"
        if path.exists():
            _SITEMAP_DATES = dict(re.findall(
                r"<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>",
                path.read_text(encoding="utf-8"),
            ))
    return _SITEMAP_DATES


def page_date(rel: Path):
    """(published, modified) as ISO dates for one page."""
    slug = re.sub(r"\.html$", "", str(rel).replace("\\", "/"))
    if slug in POST_DATES:
        return POST_DATES[slug], POST_DATES[slug]
    value = sitemap_dates().get(canonical(rel), "")
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", value or ""):
        value = FALLBACK_DATE
    return value, value


def human_date(iso: str) -> str:
    try:
        return datetime.strptime(iso, "%Y-%m-%d").strftime("%-d %B %Y")
    except ValueError:
        return iso


def page_slug(rel: Path) -> str:
    s = str(rel).replace("\\", "/")
    if s == "index.html":
        return ""
    # A directory index keeps its directory in the canonical URL, so
    # community/index.html is /community/ rather than the site root.
    if s.endswith("/index.html"):
        return s[: -len("index.html")]
    return re.sub(r"\.html$", "", s)


def canonical(rel: Path) -> str:
    slug = page_slug(rel)
    return f"{SITE}/{slug}" if slug else f"{SITE}/"


def unescape_all(text: str) -> str:
    """Decode nested entities left behind by older builds, without eating real text."""
    for _ in range(6):
        decoded = unescape(text or "")
        if decoded == text:
            break
        text = decoded
    return text


def first_text(html: str, tag: str) -> str:
    m = re.search(rf"<{tag}[^>]*>(.*?)</{tag}>", html, re.I | re.S)
    if not m:
        return ""
    return clean(unescape_all(re.sub(r"<[^>]+>", " ", m.group(1))).strip())


def clean(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def existing_meta(html: str):
    t = re.search(r"<title[^>]*>(.*?)</title>", html, re.I | re.S)
    d = re.search(r'<meta\s+name="description"[^>]*content="([^"]*)"', html, re.I)
    title = clean(re.sub(r"\s+", " ", t.group(1))) if t else ""
    desc = clean(d.group(1)) if d else ""
    return unescape_all(title), unescape_all(desc)


def existing_keywords(html: str) -> str:
    m = re.search(r'<meta\s+name="keywords"[^>]*content="([^"]*)"', html, re.I)
    return clean(unescape_all(m.group(1))) if m else ""


# Sharper share copy for the hub pages. The <title> stays keyword-led; the
# social headline is written to earn the click without turning into clickbait.
SHARE_COPY = {
    "techtopics.html": {
        "share_title": "Clear guides to the tech that matters",
        "desc": "Understand AI, cloud, security, quantum, robotics and more without the jargon. Every guide gives you the mental model, the limits and the next step.",
    },
    "blog.html": {
        "share_title": "The stories that actually matter",
        "desc": "Clear, practical stories on technology, money, creativity, gaming, health and everyday life — plain language, no hype.",
        "keywords": "blog, technology, money, creativity, gaming, everyday life, product guides, digital infohub, 2026",
    },
    "software.html": {
        "share_title": "Free browser tools that replace paid software",
        "desc": "A full Creative Studio plus AI assistants and everyday utilities: music makers, a photo editor, animation, pixel art and 60+ tools that run locally in your browser.",
        "keywords": "free online tools, creative studio, music maker, midi sequencer, photo editor, animation software, pixel art, ai assistant, browser tools",
    },
    "techproducts.html": {
        "share_title": "Tech that earns its place: 2026 buying guides",
        "desc": "Hands-on buying guidance for laptops, phones, audio and wearables — chosen for professionals and small teams, not spec-sheet bragging rights.",
        "keywords": "tech products, gadget reviews, buying guide, laptops, phones, wearables, 2026",
    },
    "shop.html": {
        "share_title": "Shop — software, tech picks, book, merch and services",
        "desc": "One storefront for Digital Infohub: software downloads on Gumroad, tech products, our first book on Amazon UK, Spreadshop merch, TikTok Shop picks and paid services.",
        "keywords": "digital infohub shop, software downloads, tech products, book, Amazon UK, Spreadshop, TikTok Shop, services, Gumroad",
    },
    "games.html": {
        "share_title": "Take a five-minute break in Pixel Palace",
        "desc": "Thirteen free browser games — Block Defender, Neon Horizon, Signal Shift, Snake, 2048 and more. No downloads, no accounts, works on desktop and mobile.",
        "keywords": "free browser games, online arcade, snake game, 2048, pong, typing game",
    },
    "subscribe.html": {
        "share_title": "One email a week. All the signal.",
        "desc": "The AI, market and software stories that matter, plus new tools before anyone else. Free, no spam, unsubscribe anytime.",
        "keywords": "tech newsletter, AI newsletter, technology updates, digital infohub newsletter",
    },
    "about.html": {
        "share_title": "A free digital playground with a working twin for everyday things",
        "desc": "60+ browser tools, 35+ plain-language guides, a Japan Desk, games, interactive 3D and a shared community — independent, free and built by one designer.",
        "keywords": "about digital infohub, free browser tools, independent tech publication, community, digital playground",
    },
    "services.html": {
        "share_title": "Services with the price on the page",
        "desc": "Business and project landing pages for a permanent £2.99 (was £20), the Limited-Time £1.99 Blog Promotion (was £10), graphic design from £20, social media from £10/month and homepage advertising for £100/year — plus everything that stays free.",
        "keywords": "landing page price, business page on digital infohub, new project page, example business page, blog promotion, £1.99 blog promotion, graphic design pricing, social media marketing, advertise on tech site, digital infohub services",
    },
    "business.html": {
        "share_title": "Example business landing page: Harbour & Pine (sample)",
        "desc": "A live sample of a business landing page on Digital Infohub, with dummy logos, dummy text, products and reviews. Business and project landing pages cost a permanent £2.99 (was £20).",
    },
    "contact.html": {
        "share_title": "Talk to Digital Infohub",
        "desc": "Contact Digital Infohub about landing pages, design, social media, blog features, advertising or a free tool. Email services@digitalinfohub.net directly — no contact form.",
        "keywords": "contact digital infohub, tech support, advertising enquiry",
    },
    "advertise.html": {
        "share_title": "Reach tech professionals who make buying decisions",
        "desc": "Put your product in front of developers, founders and technology leaders with clear, respectful advertising that respects their attention.",
        "keywords": "advertise, tech audience, developer marketing, digital infohub advertising",
    },
    "coincompass.html": {
        "share_title": "Crypto and stock graphs, without the noise",
        "desc": "A calm, private dashboard for crypto and market context: live prices, portfolio tracking and risk signals in one place.",
        "keywords": "crypto tracker, market tracker, bitcoin, portfolio, coincompass, crypto charts, stock charts",
    },
    "privacy-policy.html": {
        "desc": "How Digital Infohub handles data, cookies, advertising and analytics — clearly explained.",
    },
}


# Search-result and social copy for posts whose original headlines were long.
POST_META = {
    "ai-agent-economy-october-catalysts": {
        "title": "AI Agents Meet October's Market Catalysts | Digital Infohub",
        "share_title": "AI agents meet October's market catalysts",
    },
    "ai-math-robotics-security-sept-2026": {
        "title": "AI, Maths, Robotics and Security: Tech This Week | Digital Infohub",
        "share_title": "AI, maths, robotics and security: the week in tech",
    },
    "ai-model-wars-august-2026": {
        "title": "AI Model Wars: DeepSeek, Grok and Qwen Compared | Digital Infohub",
        "share_title": "AI model wars: DeepSeek, Grok and Qwen compared",
    },
    "ai-wearables-2026": {
        "title": "AI Wearables 2026: Smart Glasses Take Over | Digital Infohub",
        "share_title": "AI wearables 2026: smart glasses take over",
    },
    "beating-syllabus-overload-with-smarter-medical-learning": {
        "title": "Beating Syllabus Overload with Smarter Learning | Digital Infohub",
        "share_title": "Beating syllabus overload with smarter learning",
    },
    "cybersecurity-ai-investment-2026": {
        "title": "Is Cybersecurity the Next Big AI-Era Investment? | Digital Infohub",
        "share_title": "Is cybersecurity the next big AI-era investment?",
    },
    "greygrid-studio-shows-that-great-design-doesn-t-need-to-be-loud": {
        "title": "GreyGrid.Studio: Quiet Design That Works | Digital Infohub",
        "desc": "Clean design is hard to get right. GreyGrid.Studio shows how typography, composition and restraint beat visual overload.",
        "share_title": "Great design doesn't need to be loud",
    },
    "how-to-clear-cache-on-iphone": {
        "desc": "Clear cache on iPhone safely: Safari website data, app caches, offloading apps and storage fixes, step by step for 2026.",
        "share_title": "How to clear cache on iPhone — safely",
    },
    "how-to-do-a-push-up-month": {
        "keywords": "push-up month, push-up challenge, Rep Counter, January push-up challenge, push-up chart maker, printable tracker",
    },
    "how-to-screen-record-on-iphone": {
        "desc": "How to screen record on iPhone: Control Centre setup, internal audio, microphone sound, editing and sharing, step by step.",
        "share_title": "How to screen record on iPhone",
    },
    "how-to-stay-safe-online-2026": {
        "title": "Staying Safe Online in 2026: Beyond the Basics | Digital Infohub",
        "desc": "Passwords, MFA, phone security and AI-driven threats: a practical 2026 checklist for staying safe online.",
        "share_title": "Staying safe online in 2026: beyond the basics",
    },
    "meet-teamtbm": {
        "title": "Meet TeamTBM: Young Creators Building Games | Digital Infohub",
        "desc": "Meet TeamTBM, the young creators building games and digital communities since 2019, with recent talks at Eastbourne DigiFest.",
        "share_title": "Meet TeamTBM: young creators building games",
    },
    "newest-apple-watch-2026": {
        "title": "Newest Apple Watch 2026: Series 12 and Ultra 4 | Digital Infohub",
        "share_title": "Newest Apple Watch 2026: Series 12 and Ultra 4",
    },
    "newest-ipad-2026": {
        "title": "Newest iPad 2026: Models, Features and Which to Buy | Digital Infohub",
        "share_title": "Newest iPad 2026: models and features",
    },
    "newest-iphone-2026": {
        "title": "Newest iPhone 2026: iPhone 18 Pro and Foldable Duo | Digital Infohub",
        "share_title": "Newest iPhone 2026: iPhone 18 Pro and foldable Duo",
    },
    "newest-samsung-phone-2026": {
        "title": "Newest Samsung Phone 2026: S26 and Fold8 Explained | Digital Infohub",
        "share_title": "Newest Samsung phone 2026: S26 and Fold8",
    },
    "quantum-computing-breakthroughs-2026": {
        "title": "Quantum Computing in 2026: Breakthroughs That Matter | Digital Infohub",
        "share_title": "Quantum computing in 2026: breakthroughs that matter",
    },
    "small-biz-philly-a-great-resource-for-local-entrepreneurs": {
        "title": "Small Biz Philly: A Resource for Local Entrepreneurs | Digital Infohub",
        "share_title": "Small Biz Philly: a resource for local entrepreneurs",
    },
    "tech-market-sell-off-october-2026": {
        "title": "Tech Sell-Off: AI Capex and Geopolitical Risk | Digital Infohub",
        "desc": "The tech sell-off explained: AI capital-spending concerns, geopolitical risk and what moved Nasdaq, the S&P 500 and safe havens.",
        "share_title": "Tech sell-off: AI capex and geopolitical risk",
    },
    "tech-trends-october-2026": {
        "title": "The 3 Tech Trends Defining Late 2026 | Digital Infohub",
        "share_title": "The 3 tech trends defining late 2026",
    },
    "top-tech-headlines-sept-2026": {
        "title": "Top Tech Headlines: Nvidia, OpenAI and AI Copyright | Digital Infohub",
        "share_title": "Top tech headlines: Nvidia, OpenAI and AI copyright",
    },
    "zenvy-screen-time-app-for-families": {
        "keywords": "Zenvy, screen time app, parental controls, family screen time, ZenCoins, rewards for kids, positive parenting, family tech",
        "share_title": "Zenvy: more control over screen time, less arguing at home",
    },
    "key4games-what-to-know-before-you-buy": {
        "keywords": "Key4Games, K4G, game keys, gaming accounts, gift cards, prepaid cards, Trustpilot, checkout fees, digital games",
        "share_title": "Key4Games: game keys, accounts and what to check before you buy",
    },
    "orlo-document-reminder-app": {
        "keywords": "Orlo, GetOrlo, document reminder app, AI document scanner, renewal reminders, insurance renewal, MOT reminder, utility bills, life admin",
        "share_title": "Orlo: stop missing renewals and overpaying on bills",
    },
    "montappli-small-web-apps": {
        "keywords": "montappli, mise., Kcalcul, ExaGe, Créno, Chahine Meftout, one-person software studio, web apps, recipe app, calorie tracking, garage booking, Geneva taxi exam",
        "share_title": "montappli: small web apps that do one thing properly",
    },
    "tiny-tummies-baby-tracker-app": {
        "keywords": "Tiny Tummies, baby tracker, baby log, iPhone, Apple Watch, Siri, night feeds, no subscription, £9.99",
        "share_title": "Tiny Tummies: a baby tracker made for tired parents",
    },
    "wanderly-travel-esim": {
        "keywords": "Wanderly, Wanderly eSIM, travel eSIM, prepaid data plan, international data, eSIM for travel, 200 countries, free eSIM trial",
        "share_title": "Wanderly eSIM: travel data for 200+ countries without a physical SIM",
    },
    "rewarx-ai-product-photography": {
        "keywords": "Rewarx Studio, Rewarx, AI product photography, product photo generator, ghost mannequin, virtual try-on, Shopify AI Toolkit, MCP, e-commerce images",
        "share_title": "Rewarx Studio: AI product photography for online shops",
    },
    "mealwright-meal-planner": {
        "keywords": "Mealwright, Mealwright meal planner, Android meal planner, weekly meal plan, shopping list app, recipe import, keto, paleo, carnivore, no subscription, Wrightway Software",
        "share_title": "Mealwright: weekly meal planning for Android without the subscription",
    },
}


def choose_meta(rel: Path, html: str):
    key = rel.name
    posix = rel.as_posix()
    old_title, old_desc = existing_meta(html)
    if posix in PAGE_META:
        meta = dict(PAGE_META[posix])
        meta.update(SHARE_COPY.get(posix, {}))
        return meta
    if key in PAGE_META:
        meta = dict(PAGE_META[key])
        meta.update(SHARE_COPY.get(key, {}))
        return meta
    if rel.parent.name == "software":
        h1 = first_text(html, "h1") or rel.stem.title()
        title = old_title if ("Digital Infohub" in old_title and "free browser tool" not in old_title.lower()) else f"{h1} — Free Browser Tool | Digital Infohub"
        return {
            "kind": "software-detail", "type": "website",
            "title": title,
            "desc": f"{h1} is a free browser-based tool from Digital Infohub. No signup, no install — it runs locally in your browser.",
            "keywords": f"{h1}, free online tool, browser tool, digital infohub",
        }
    if rel.parent.name == "post":
        h1 = first_text(html, "h1") or rel.stem.replace("-", " ").title()
        override = POST_META.get(rel.stem, {})
        title = override.get("title") or old_title or h1
        if "Digital Infohub" not in title:
            title = f"{title} | Digital Infohub"
        desc = override.get("desc") or old_desc or f"{h1} — analysis and practical context from Digital Infohub."
        return {
            "kind": "post", "type": "article",
            "title": title,
            "desc": desc,
            "keywords": override.get("keywords") or existing_keywords(html) or "technology, AI, digital infohub",
            "share_title": override.get("share_title") or re.sub(r"\s*\|\s*Digital Infohub.*$", "", title),
        }
    stem = rel.stem
    if stem in TOPIC_IMAGES:
        title = old_title or f"{first_text(html, 'h1') or stem.title()} | Digital Infohub"
        if "Digital Infohub" not in title:
            title = f"{title} | Digital Infohub"
        return {
            "kind": "techtopics", "type": "article",
            "title": title,
            "desc": old_desc or f"{first_text(html, 'h1')} — a clear guide from Digital Infohub.",
            "keywords": existing_keywords(html) or "technology guide, digital infohub",
            "share_title": re.sub(r"\s*\|\s*Digital Infohub.*$", "", title),
        }
    if rel.parent.name == "games":
        return {
            "kind": "games", "type": "website",
            "title": old_title or f"{first_text(html, 'h1') or rel.stem.title()} — Free Browser Game | Digital Infohub",
            "desc": old_desc or f"Play {first_text(html, 'h1') or rel.stem.title()} free in your browser on Digital Infohub. No download, no signup.",
            "keywords": existing_keywords(html) or "free browser game, online arcade, digital infohub",
        }
    if key in TOOL_TITLES:
        name, desc = TOOL_TITLES[key]
        return {
            "kind": "tool", "type": "website",
            "title": f"Free {name} | Digital Infohub",
            "desc": f"{desc} No signup or install required.",
            "keywords": f"{name}, free online tool, browser tool, digital infohub",
        }
    h1 = first_text(html, "h1") or rel.stem.replace("-", " ").title()
    title = old_title or f"{h1} | Digital Infohub"
    if "Digital Infohub" not in title:
        title = f"{title} | Digital Infohub"
    return {
        "kind": "post" if rel.parent.name == "post" else "blog", "type": "website",
        "title": title,
        "desc": old_desc or f"{h1} — technology analysis, guides and tools from Digital Infohub.",
        "keywords": "technology, digital infohub",
    }


def seo_block(rel: Path, meta: dict, html_snapshot=None) -> str:
    # A page written in Japanese must not tell search engines it is English.
    page_lang = "en"
    if html_snapshot:
        m = re.search(r'<html[^>]*\blang="([a-zA-Z-]+)"', html_snapshot, re.I)
        if m:
            page_lang = m.group(1).lower().split("-")[0]
    url = canonical(rel)
    title = meta["title"]
    desc = clean(meta["desc"])
    keywords = meta.get("keywords", "")
    kind = meta.get("kind", "blog")
    image = meta.get("image") or f"{SITE}/assets/og-cover.png"
    image_alt = meta.get("image_alt") or "Digital Infohub — tech intelligence for professionals"
    lang = meta.get("lang", "en")
    locale = meta.get("locale") or ("ja_JP" if lang == "ja" else "en_US")
    share_title = meta.get("share_title") or title
    share_desc = clean(meta.get("share_desc") or desc)
    section = {
        "blog": "Blog", "community": "Community", "techtopics": "Tech Topics", "software": "Software",
        "software-detail": "Software", "techproducts": "Tech Products",
        "games": "Games", "tool": "Tools", "coincompass": "CoinCompass", "post": "Blog",
        "news": "News", "quiz": "Quiz", "shop": "Shop",
    }.get(kind, "")

    crumbs = [{"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"}]
    section_url = ""
    if section and page_slug(rel):
        section_url = f"{SITE}/{section.lower().replace(' ', '')}"
        crumbs.append({"@type": "ListItem", "position": 2, "name": section, "item": section_url})
    if page_slug(rel) and section_url.rstrip("/") != url.rstrip("/"):
        crumbs.append({"@type": "ListItem", "position": len(crumbs) + 1, "name": title.split("|")[0].strip(), "item": url})

    ld_snapshot = html_snapshot or ""
    existing_ld = bool(re.search(r"application/ld\+json", ld_snapshot))
    has_breadcrumb_ld = existing_ld and '"BreadcrumbList"' in ld_snapshot
    graph_nodes = [
            {
                "@type": "Organization", "@id": f"{SITE}/#organization",
                "name": "Digital Infohub", "url": f"{SITE}/",
                "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/icon-512.png", "width": 512, "height": 512},
                "description": "Independent technology publication for everyone: world and tech news, clear guides, free browser tools, games and live market context.",
                "sameAs": [
                    "https://www.facebook.com/digitalinfohubnet",
                    "https://www.instagram.com/digital_infohub/",
                    "https://www.tiktok.com/@digitalinfohubnet",
                    "https://www.linkedin.com/company/digitalinfohub",
                    "https://www.youtube.com/@digitalinfohubnet",
                    "https://bsky.app/profile/digitalinfohub.bsky.social",
                ],
            },
            {
                "@type": "WebSite", "@id": f"{SITE}/#website", "url": f"{SITE}/",
                "name": "Digital Infohub", "publisher": {"@id": f"{SITE}/#organization"},
                "inLanguage": lang,
                "potentialAction": {
                    "@type": "SearchAction",
                    "target": {"@type": "EntryPoint", "urlTemplate": f"{SITE}/?q={{search_term_string}}"},
                    "query-input": "required name=search_term_string",
                },
            },
            {
                "@type": "WebPage", "@id": f"{url}#webpage", "url": url,
                "name": title, "description": desc,
                "isPartOf": {"@id": f"{SITE}/#website"},
                "about": {"@id": f"{SITE}/#organization"},
                "inLanguage": lang,
                "primaryImageOfPage": {"@type": "ImageObject", "url": image, "width": 1200, "height": 630},
            },
    ]
    # A page-specific entity, so answer engines can tell an article from a tool
    # page instead of seeing the same WebPage envelope everywhere.
    if kind == "post":
        published, modified = page_date(rel)
        graph_nodes.insert(2, {
            "@type": "BlogPosting", "@id": f"{url}#article",
            "headline": title.split("|")[0].strip(),
            "description": desc,
            "image": [image],
            "url": url,
            "mainEntityOfPage": {"@id": f"{url}#webpage"},
            "datePublished": published,
            "dateModified": modified,
            "inLanguage": lang,
            "isAccessibleForFree": True,
            "articleSection": section or "Blog",
            "author": {"@id": f"{SITE}/#organization"},
            "publisher": {"@id": f"{SITE}/#organization"},
        })
    elif kind in ("software-detail", "tool"):
        name = title.split("|")[0].split("—")[0].strip()
        graph_nodes.insert(2, {
            "@type": "SoftwareApplication", "@id": f"{url}#app",
            "name": name,
            "description": desc,
            "url": url,
            "image": image,
            "applicationCategory": "WebApplication",
            "operatingSystem": "Any modern browser",
            "browserRequirements": "Runs locally in the browser; no installation",
            "isAccessibleForFree": True,
            "offers": {"@type": "Offer", "price": "0", "priceCurrency": "GBP"},
            "inLanguage": lang,
            "publisher": {"@id": f"{SITE}/#organization"},
        })
    if not has_breadcrumb_ld:
        graph_nodes.append({"@type": "BreadcrumbList", "itemListElement": crumbs})
    graph = {"@context": "https://schema.org", "@graph": graph_nodes}
    ld = json.dumps(graph, ensure_ascii=False, separators=(",", ":"))

    return f"""<!-- DIH:HEAD -->
<script>try{{var t=localStorage.getItem('dih_theme')||'dark';document.documentElement.setAttribute('data-theme',t);document.documentElement.setAttribute('data-dih','');}}catch(e){{document.documentElement.setAttribute('data-dih','');}}</script>
<meta name="theme-color" content="#07070c">
<meta name="color-scheme" content="dark light">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="author" content="Digital Infohub">
<meta name="keywords" content="{escape_attr(keywords)}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="{page_lang}" href="{url}">
<link rel="alternate" hreflang="x-default" href="{url}">
<meta property="og:type" content="{meta.get('type', 'website')}">
<meta property="og:site_name" content="Digital Infohub">
<meta property="og:title" content="{escape_attr(share_title)}">
<meta property="og:description" content="{escape_attr(share_desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{escape_attr(image)}">
<meta property="og:image:secure_url" content="{escape_attr(image)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{escape_attr(image_alt)}">
<meta property="og:locale" content="{locale}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{escape_attr(share_title)}">
<meta name="twitter:description" content="{escape_attr(share_desc)}">
<meta name="twitter:image" content="{escape_attr(image)}">
<meta name="twitter:image:alt" content="{escape_attr(image_alt)}">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.unsplash.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=20270328">
<script type="application/ld+json">{ld}</script>
<!-- /DIH:HEAD -->"""


def escape_attr(text: str) -> str:
    return (text or "").replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")



# The shared head block below always supplies these two links.
DEFAULT_FONT_HREF = (
    "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900"
    "&family=JetBrains+Mono:wght@400;500;600&display=swap"
)
DEFAULT_FONT_LINK = f'<link href="{DEFAULT_FONT_HREF}" rel="stylesheet">'
STANDARD_ICON_RE = re.compile(
    r'href="(?:/assets/favicon-(?:32|16)\.png|/assets/favicon\.ico|/assets/icon-(?:192|512)\.png'
    r'|/assets/apple-touch-icon\.png|/assets/logo\.png)"',
    re.I,
)


def google_font_families(href: str) -> set[str]:
    """Family names requested by a Google Fonts CSS2 URL (``+`` decoded)."""
    return set(re.findall(r'family=([^:&"]+)', href.replace('+', ' ')))


def font_link_covers_default(html: str) -> bool:
    """True when a page already loads Inter and JetBrains Mono in its own
    (usually combined) Google Fonts request, e.g. the arcade page."""
    for href in re.findall(r'<link[^>]+href="(https://fonts\.googleapis\.com/css2\?[^"]+)"[^>]*>', html, flags=re.I):
        if {'Inter', 'JetBrains Mono'} <= google_font_families(href):
            return True
    return False


def dedupe_default_assets(html: str) -> str:
    """Remove base CSS/font links that the shared head block already adds.

    Hand-authored pages and earlier generators each brought their own
    site.css and Inter/JetBrains link, so every normalise pass stacked a second
    render-blocking request. Custom display fonts (arcade/game pages) are kept.
    """
    html = re.sub(r'\n?[ \t]*<link[^>]+href="/assets/site\.css(?:\?[^"]*)?"[^>]*>', '', html, flags=re.I)

    def keep_custom(match: re.Match) -> str:
        tag = match.group(0)
        fine = re.search(r'href="([^"]+)"', tag)
        if not fine:
            return ''
        custom = google_font_families(fine.group(1)) - {'Inter', 'JetBrains Mono'}
        return tag if custom else ''

    return re.sub(
        r'\n?[ \t]*<link[^>]+href="https://fonts\.googleapis\.com/css2\?[^"]*"[^>]*>',
        keep_custom,
        html,
        flags=re.I,
    )


def update_head(html: str, rel: Path, meta: dict) -> str:
    # Keep page-specific icons (e.g. CoinCompass's SVG favicon) across rebuilds.
    # Default favicons are re-added by seo_block().
    custom_icons = [
        tag for tag in re.findall(r'<link\s+rel="(?:icon|shortcut icon)"[^>]*>', html, flags=re.I)
        if not STANDARD_ICON_RE.search(tag)
    ]
    html = strip_injected(html)
    html = dedupe_default_assets(html)
    title = escape_attr(meta["title"])
    desc = escape_attr(clean(meta["desc"]))

    if re.search(r"<title>.*?</title>", html, re.I | re.S):
        html = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", html, count=1, flags=re.I | re.S)
    else:
        html = re.sub(r"(<head[^>]*>)", r"\1\n<title>" + title + "</title>", html, count=1, flags=re.I)

    if re.search(r'<meta\s+name="description"', html, re.I):
        html = re.sub(r'<meta\s+name="description"[^>]*>', f'<meta name="description" content="{desc}">', html, count=1, flags=re.I)
    else:
        html = re.sub(r"(<meta\s+charset[^>]*>)", r'\1\n<meta name="description" content="' + desc + '">', html, count=1, flags=re.I)

    # Remove stale social / canonical / icon tags; the shared block replaces them.
    html = re.sub(r'\n?<link\s+rel="canonical"[^>]*>', "", html, flags=re.I)
    # Replaced below with the pair for this page's own language; the multilingual
    # ja/de/ko cluster on the homepage is left alone.
    html = re.sub(r'\n?<link\s+rel="alternate"\s+hreflang="(?:en|x-default)"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<meta\s+(?:property|name)="(?:og|twitter):[^"]*"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<link\s+rel="(?:icon|apple-touch-icon|shortcut icon|manifest)"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<meta\s+name="theme-color"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<meta\s+name="robots"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<meta\s+name="author"[^>]*>', "", html, flags=re.I)
    html = re.sub(r'\n?<meta\s+name="keywords"[^>]*>', "", html, flags=re.I)

    block = seo_block(rel, meta, html)
    # A page with its own combined font link (Press Start 2P + Inter +
    # JetBrains Mono) needs no second Google Fonts request.
    if font_link_covers_default(html):
        block = block.replace(DEFAULT_FONT_LINK + "\n", "").replace(DEFAULT_FONT_LINK, "")
    if custom_icons:
        block += "\n" + "\n".join(dict.fromkeys(custom_icons))
    html = html.replace("</head>", block + "\n</head>", 1)
    return html


def update_body(html: str, rel: Path, meta: dict) -> str:
    kind = meta.get("kind", "blog")
    page = "tool" if kind == "tool" else ("games" if kind == "games" else ("subscribe" if kind == "subscribe" else ("coincompass" if kind == "coincompass" else ("news" if kind == "news" else ("quiz" if kind == "quiz" else "")))))
    attr = f' data-page="{page}"' if page else ""

    m = re.search(r"<body([^>]*)>", html, re.I)
    if m:
        attrs = m.group(1)
        attrs = re.sub(r'\sdata-page="[^"]*"', "", attrs)
        html = html[: m.start()] + f"<body{attrs}{attr}>" + html[m.end():]
    else:
        return html

    if "data-dih" not in html[:600]:
        html = re.sub(r"<html([^>]*)>", r'<html\1 data-dih="">', html, count=1, flags=re.I)

    body_open = re.search(r"<body[^>]*>", html, re.I)
    html = html[: body_open.end()] + "\n" + ambient_html(str(rel)) + "\n" + header_html() + html[body_open.end():]

    # Normalising a page twice must be a no-op. The freshness line, visual
    # gallery and script tag are injected here, so remove the previous copies
    # before writing the new ones instead of stacking a second set.
    html = re.sub(r'<p class="dih-updated">.*?</p>\s*', "", html, flags=re.S)
    html = re.sub(r'<script src="/assets/site\.js(?:\?v=[0-9]+)?" defer></script>\s*', "", html)
    html = re.sub(r'<script src="/assets/chrome\.js(?:\?v=[0-9]+)?" defer></script>\s*', "", html)
    html = re.sub(r'<script src="/assets/(?:consent|ads-init)\.js(?:\?v=[0-9]+)?" defer></script>\s*', "", html)
    html = re.sub(r'\s*<a href="#" data-dih-consent-open>Cookie settings</a>', "", html)

    # CoinCompass is deliberately minimal: it owns its "keep exploring" shelf
    # and does not need the gallery or the generic explore grid.
    tail = "" if kind == "coincompass" else updated_note(rel, kind, meta) + gallery_html(str(rel), kind) + "\n" + explore_html(kind) + "\n"
    sponsor = sponsor_for(rel, kind)
    if sponsor:
        tail += sponsor_html(sponsor) + "\n"
    tail += footer_html() + "\n"
    if "/assets/site.js" not in html:
        tail += script_tag() + "\n"
    if "ads-init.js" not in tail:
        tail += '<script src="/assets/ads-init.js?v=20270317" defer></script>\n'
    idx = html.rfind("</body>")
    if idx == -1:
        return html
    return html[:idx] + tail + html[idx:]


UPDATED_COPY = {
    "en": ("Last updated", "Checked for working links;", "how this page is maintained"),
    "ja": ("最終更新", "リンク切れを確認済み：", "このページの更新方針"),
}

# A price check only makes sense on a shopping page.
UPDATED_COPY_BY_KIND = {
    "post": {
        "en": ("Last updated", "Reviewed for accuracy;", "how this page is maintained"),
        "ja": ("最終更新", "内容を確認済み：", "このページの更新方針"),
    },
    "techproducts": {
        "en": ("Last updated", "Checked for working links and current prices;", "how this page is maintained"),
        "ja": ("最終更新", "リンク切れと価格を確認済み：", "このページの更新方針"),
    },
}


MONEY_PAGES = {
    "coincompass", "invoice", "loan", "compound-interest", "save-money-assistant",
    "savesmart", "marketlens", "expense-tracker", "tool-expense-tracker",
}


def sponsor_kind(rel: str) -> str:
    """Which partner card fits this page. Money pages get SaveGrow Lab, the
    rest get the handmade shop that suits creative and gift content."""
    name = rel.replace("\\", "/")
    stem = name.rsplit("/", 1)[-1].replace(".html", "")
    if stem in MONEY_PAGES:
        return "money"
    if any(word in name for word in ("money", "loan", "invoice", "budget", "invest", "finance")):
        return "money"
    return "creative"


def sponsor_for(rel: Path, kind: str) -> str | None:
    """Partner card for a page, or None when the page carries no card.

    Content families and the community lounge/feed get a card; the community
    index and the remaining utility pages stay clear.
    """
    name = rel.as_posix()
    if kind in ("blog", "post", "techproducts", "software", "software-detail", "tool", "games"):
        return sponsor_kind(name)
    if name in ("community/chat.html", "community/post.html"):
        return "creative"
    return None


def updated_note(rel: Path, kind: str, meta: dict) -> str:
    """Visible freshness line for articles and tools.

    Guides print their own "updated" date from build_topics.py; this covers the
    two families that had none, so every article and tool page states when it
    was last checked. Japanese-language pages get Japanese wording.
    """
    if kind not in ("post", "software-detail", "tool"):
        return ""
    _, modified = page_date(rel)
    lang = meta.get("lang", "en")
    table = UPDATED_COPY_BY_KIND.get(kind, UPDATED_COPY)
    label, checked, link = table.get(lang, table["en"])
    return (f'<p class="dih-updated"><span>{label} '
            f'<time datetime="{modified}">{human_date(modified)}</time></span>'
            f'<span>{checked} <a href="/about">{link}</a>.</span></p>\n')


def strip_visuals(html: str) -> str:
    for start, end in [
        ("<!-- DIH:GALLERY -->", "<!-- /DIH:GALLERY -->"),
        ("<!-- DIH:AMBIENT -->", "<!-- /DIH:AMBIENT -->"),
    ]:
        html = re.sub(re.escape(start) + r".*?" + re.escape(end) + r"\n?", "", html, flags=re.S)
    return html


def process_index(path: Path) -> bool:
    """Homepage: keep its hand-authored head and chrome, add the visual layer."""
    rel = path.relative_to(ROOT)
    html = path.read_text(encoding="utf-8")
    # Keep the homepage footer in step with the shared chrome in chrome.py.
    cleaned = re.sub(
        r"<!-- DIH:FOOTER -->.*?<!-- /DIH:FOOTER -->",
        lambda _m: footer_html(),
        html,
        flags=re.S,
    )
    # Homepage v2 owns its full layout (banner, tabs, interest board); the
    # builder must not re-insert the gallery or reorder sections.
    if 'data-home="v2"' in cleaned:
        if cleaned != html:
            path.write_text(cleaned, encoding="utf-8")
            return True
        return False
    cleaned = strip_visuals(cleaned)
    if 'data-page="home"' not in cleaned:
        cleaned = re.sub(r"<body([^>]*)>", r'<body\1 data-page="home">', cleaned, count=1, flags=re.I)
    body_open = re.search(r"<body[^>]*>", cleaned, re.I)
    if not body_open:
        return False
    cleaned = cleaned[: body_open.end()] + "\n" + ambient_html(str(rel)) + cleaned[body_open.end():]
    marker = "<!-- Daily insight -->"
    if marker in cleaned:
        # Keep the homepage gallery inside the page flow, not after the content.
        cleaned = cleaned.replace(marker, gallery_html(str(rel), "home") + "\n" + marker, 1)
    else:
        marker = "<!-- DIH:FOOTER -->"
    if "dih-gallery" not in cleaned and marker in cleaned:
        cleaned = cleaned.replace(marker, gallery_html(str(rel), "home") + "\n" + marker, 1)
    elif "dih-gallery" not in cleaned:
        idx = cleaned.rfind('<footer class="dih-footer"')
        if idx == -1:
            return False
        cleaned = cleaned[:idx] + gallery_html(str(rel), "home") + "\n" + cleaned[idx:]
    if cleaned != html:
        path.write_text(cleaned, encoding="utf-8")
        return True
    return False


def optimise_images(html: str) -> str:
    """Add lazy loading hints to content images, leaving logos and heroes fast."""
    def with_attrs(tag: str, attrs: list[str]) -> str:
        if not attrs:
            return tag
        if tag.endswith('/>'):
            return tag[:-2].rstrip() + ' ' + ' '.join(attrs) + ' />'
        if tag.endswith('>'):
            return tag[:-1].rstrip() + ' ' + ' '.join(attrs) + '>'
        return tag

    def fix(match):
        tag = match.group(0)
        if re.search(r'\bsrc=""', tag) or 'src=' not in tag:
            return tag
        # Logos, avatars and flags are small or above the fold; keep them eager.
        if re.search(r'(?:class|alt|src)="[^"]*(?:logo|avatar|icon|flag)', tag, re.I):
            return tag
        attrs = []
        if 'decoding=' not in tag:
            attrs.append('decoding="async"')
        if 'loading=' not in tag and 'fetchpriority="high"' not in tag:
            dims = re.search(r'width="(\d+)"[^>]*height="(\d+)"', tag)
            large = bool(dims and int(dims.group(1)) >= 1000 and int(dims.group(2)) >= 600)
            if not large:
                attrs.insert(0, 'loading="lazy"')
        return with_attrs(tag, attrs)
    return re.sub(r'<img\b[^>]*>', fix, html, flags=re.I)


def process(path: Path) -> bool:
    rel = path.relative_to(ROOT)
    html = path.read_text(encoding="utf-8")
    meta = choose_meta(rel, html)
    # One unique social card per page (see scripts/og_images.py), so no two
    # shared links ever show the same thumbnail.
    slug = str(rel).replace("\\", "/")
    if slug.endswith(".html"):
        slug = slug[:-5]
    slug = "home" if slug in ("", "index") else slug.strip("/").replace("/", "-").lower()
    meta["image"] = f"{SITE}/assets/og/{slug}.jpg"
    image_title = re.sub(r"\s*[|—]\s*Digital Infohub.*$", "", meta.get("title", "Digital Infohub")).strip()
    meta["image_alt"] = image_title if "Digital Infohub" in image_title else f"{image_title} — Digital Infohub"
    updated = optimise_images(update_body(update_head(html, rel, meta), rel, meta))
    changed = updated != html
    if changed:
        path.write_text(updated, encoding="utf-8")
    # Rebuilding a page must not drop its ad units: every page that passes
    # through this pipeline is topped back up to the planned ad units.
    from ad_revenue import process as ensure_ads
    ensure_ads(path)
    # Report what actually changed on disk, including the ad sync above.
    return path.read_text(encoding="utf-8") != html


def targets():
    if len(sys.argv) > 1:
        # The homepage has its own pipeline; never run the generic page pass on it.
        return [ROOT / a for a in sys.argv[1:] if (ROOT / a).resolve() != ROOT / "index.html"]
    pages = []
    for p in sorted(ROOT.glob("*.html")):
        if p.name in ("index.html", "digi.html"):
            continue
        pages.append(p)
    pages += sorted((ROOT / "software").glob("*.html"))
    if (ROOT / "games").exists():
        pages += sorted((ROOT / "games").glob("*.html"))
    pages += sorted((ROOT / "post").glob("*.html"))
    if (ROOT / "community").exists():
        pages += sorted((ROOT / "community").glob("*.html"))
    return pages


if __name__ == "__main__":
    changed = 0
    for path in targets():
        if path.exists() and process(path):
            print("updated", path.relative_to(ROOT))
            changed += 1
    index = ROOT / "index.html"
    if index.exists() and process_index(index):
        print("updated index.html")
        changed += 1
    print(f"{changed} page(s) updated")
