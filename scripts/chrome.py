#!/usr/bin/env python3
"""Shared site chrome (header, footer, explore block) for Digital Infohub.

Imported by apply_site.py, build_topics.py and build_post.py so every page
family renders exactly the same navigation, footer and design assets.
"""
from html import escape

SITE = "https://digitalinfohub.net"

# One primary navigation for the whole site. Nine items, then a More button
# that opens the drawer. Markets, community, quiz and the utility pages live
# in More so the top bar stays readable at 1024px.
NAV = [
    ("/", "Home"),
    ("/software", "Software"),
    ("/techtopics", "Tech Topics"),
    ("/blog", "Blog"),
    ("/techproducts", "Tech Products"),
    ("/games", "Games"),
    ("/vr", "VR"),
    ("/news", "News"),
]

DRAWER = [
    ("/", "Home"),
    ("/software", "Software & tools"),
    ("/techtopics", "Tech Topics guides"),
    ("/blog", "Blog & analysis"),
    ("/techproducts", "Tech Products"),
    ("/shop", "Shop — paid downloads"),
    ("/games", "Pixel Palace games"),
    ("/vr", "VR hub"),
    ("/vrgames", "VR games"),
    ("/vrexperiences", "VR experiences"),
    ("/news", "World & tech news"),
    ("/coincompass", "Markets — CoinCompass"),
    ("/digi", "Digi AI guide"),
    ("/community/chat", "Community chat"),
    ("/community/post", "Share a post"),
    ("/quiz", "Tech quiz"),
    ("/terminal", "Terminal mode"),
    ("/app", "Install the app"),
    ("/extension", "Chrome extension"),
    ("/subscribe", "Subscribe"),
    ("/about", "About"),
    ("/services", "Services"),
    ("/advertise", "Advertise"),
    ("/contact", "Contact"),
]

TARGETS = {
    "/": ("🏠", "Homepage", "Today's tech briefing, tools and market pulse."),
    "/digi": ("✨", "Digi AI guide", "Ask anything — tech, markets, design or everyday life."),
    "/blog": ("📝", "Blog & analysis", "Deep dives on AI, hardware, markets and digital culture."),
    "/techtopics": ("🔬", "Tech Topics", "Clear guides to the technology shaping business."),
    "/terminal": ("⌨️", "Terminal mode", "Browse the whole hub as a Linux-like shell."),
    "/software/tedori": ("🇯🇵", "手取り計算", "給与の手取りをブラウザで概算。"),
    "/software/furusato": ("🎁", "ふるさと納税", "寄付の限度額をシミュレーション。"),
    "/software/rirekisho": ("📄", "履歴書メーカー", "JIS様式の履歴書を作成・印刷。"),
    "/software/seikyusho": ("🧾", "請求書メーカー", "インボイス対応の請求書を作成。"),
    "/software/kakutei": ("🗂️", "確定申告チェック", "必要書類と期限を診断。"),
    "/software/invoice": ("💵", "Invoice generator", "Freelance invoices with tax and PDF export."),
    "/software/loan": ("🏦", "Loan calculator", "Repayments, interest and an amortisation table."),
    "/software/timezone": ("🌍", "Meeting planner", "Find an hour that works across time zones."),
    "/software/resume": ("📑", "Résumé builder", "An ATS-friendly CV you can print or export."),
    "/software/seo-preview": ("🔎", "SEO preview", "Check titles, descriptions and social cards."),
    "/software/regex-tester": ("🧪", "Regex tester", "Test patterns with live matches, groups and a plain-English explanation."),
    "/software/contrast-checker": ("◐", "Contrast checker", "Build a five-colour palette and check WCAG 2.1 contrast ratios."),
    "/software/compound-interest": ("📈", "Compound interest", "Project savings growth with monthly contributions, a chart and a yearly table."),
    "/software/barcode-generator": ("🏷️", "Barcode generator", "Make Code 128 and EAN-13 barcodes with live preview and SVG or PNG download."),
    "/passkeys": ("🔑", "Passkeys guide", "How passwordless sign-in works, why it stops phishing and what to do if a device is lost."),
    "/wifi7": ("📶", "Wi-Fi 7 guide", "What multi-link operation, 320 MHz channels and 4096-QAM really change."),
    "/webgpu": ("🖥️", "WebGPU guide", "How WebGPU brings modern rendering and compute shaders to the browser."),
    "/software/focus-flow": ("⏱️", "FocusFlow", "Pomodoro timer, task list and focus statistics."),
    "/software/filekit": ("🗂️", "Local FileKit", "Resize, convert and compress images locally."),
    "/software/daily-desk": ("🗓️", "DailyDesk", "Plan the day, track priorities and export a list."),
    "/games/signal-shift": ("🔀", "Signal Shift", "Rotate the network tiles and reconnect the signal."),
    "/games/snake": ("🐍", "Snake", "The classic, on its own page."),
    "/games/2048": ("🔢", "2048", "Merge the tiles on a dedicated page."),
    "/software": ("🛠️", "Software & tools", "Free AI assistants and browser utilities that run locally."),
    "/techproducts": ("💻", "Tech Products", "Hands-on buying guidance for work, creativity and play."),
    "/shop": ("🛍️", "Shop", "Paid downloads for traders and walk planners, sold on Gumroad."),
    "/games": ("🎮", "Pixel Palace", "Free arcade games, playable on desktop and mobile."),
    "/vr": ("🥽", "VR hub", "Every VR game and walk-in experience in one place."),
    "/vrgames": ("🎯", "VR games", "Three WebXR games for a headset, desktop or phone."),
    "/vrexperiences": ("🖼️", "VR experiences", "Walk-in 3D places: Artify Space and Neon Gallery."),
    "/coincompass": ("🧭", "CoinCompass", "Track crypto and market context in one place."),
    "/news": ("📰", "World & Tech News", "World, science, business and culture headlines, kept separate from the tech desk."),
    "/community/chat": ("💬", "Community chat", "Five rooms — general, AI, tools, markets and 3D — shared by every visitor."),
    "/community/post": ("✍️", "Share a post", "Tips, questions and projects with replies, tags and views."),
    "/quiz": ("🎯", "Tech Quiz", "Six quick quizzes with a grade for every topic."),
    "/app": ("📲", "Install the app", "Home-screen app, offline pages and the QR code."),
    "/extension": ("🧩", "Chrome extension", "News, markets and weather from your toolbar."),
    "/subscribe": ("✉️", "Subscribe", "Weekly tech intelligence in your inbox, free."),
    "/about": ("ℹ️", "About", "Who builds Digital Infohub and why."),
    "/services": ("🧰", "Services", "Automation, AI integration and custom builds."),
    "/advertise": ("📣", "Advertise", "Reach an audience of tech professionals and founders."),
    "/privacy-policy": ("🔒", "Privacy", "How Digital Infohub handles your data."),
    "/contact": ("✉️", "Contact", "Questions about services, advertising or the site? Send a message."),
}

EXPLORE = {
    "blog": ["/techtopics", "/software", "/coincompass", "/subscribe"],
    "techtopics": ["/blog", "/software", "/techproducts", "/subscribe", "/quiz", "/news"],
    "software": ["/blog", "/techtopics", "/coincompass", "/games"],
    "software-detail": ["/software", "/blog", "/techtopics", "/games"],
    "techproducts": ["/blog", "/software", "/techtopics", "/games"],
    "shop": ["/software", "/techtopics", "/blog", "/subscribe"],
    "games": ["/software", "/blog", "/coincompass", "/techtopics"],
    "about": ["/services", "/blog", "/advertise", "/subscribe"],
    "services": ["/about", "/software", "/advertise", "/subscribe"],
    "advertise": ["/services", "/about", "/subscribe", "/blog"],
    "subscribe": ["/blog", "/techtopics", "/software", "/games"],
    "coincompass": ["/blog", "/techtopics", "/software", "/subscribe"],
    "news": ["/quiz", "/blog", "/techtopics", "/subscribe"],
    "quiz": ["/techtopics", "/news", "/blog", "/software"],
    "app": ["/extension", "/software", "/techtopics", "/subscribe"],
    "extension": ["/app", "/news", "/coincompass", "/software"],
    "privacy": ["/about", "/subscribe", "/blog", "/services"],
    "tool": ["/software", "/blog", "/techtopics", "/coincompass"],
    "post": ["/blog", "/community/post", "/techtopics", "/subscribe"],
}

# Every contextual shelf uses the same ask. The subtitle changes with the page
# family so the section still reads as page-specific rather than boilerplate.
_HEADINGS = {
    "blog": "Interested in this too?",
    "techtopics": "Interested in this too?",
    "software": "Interested in this too?",
    "software-detail": "Interested in this too?",
    "techproducts": "Interested in this too?",
    "shop": "Interested in this too?",
    "games": "Interested in this too?",
    "about": "Interested in this too?",
    "services": "Interested in this too?",
    "advertise": "Interested in this too?",
    "subscribe": "Interested in this too?",
    "coincompass": "Interested in this too?",
    "privacy": "Interested in this too?",
    "tool": "Interested in this too?",
    "post": "Interested in this too?",
    "news": "Interested in this too?",
    "quiz": "Interested in this too?",
    "app": "Interested in this too?",
    "extension": "Interested in this too?",
}

_SUBS = {
    "blog": "One more article, guide or tool before you go.",
    "techtopics": "Guides that make you the most informed person in the room.",
    "software": "Free tools with no signup and no install.",
    "software-detail": "Every tool in the suite is free and runs in your browser.",
    "techproducts": "Product guides, industry analysis and tools worth your time.",
    "shop": "Free browser tools, plain guides and more from the hub.",
    "games": "Fresh guides and tools while you recharge.",
    "about": "The rest of the hub, in one click.",
    "services": "See how we work, who we work with and what we build.",
    "advertise": "Audience, formats and the stories that perform.",
    "subscribe": "Start with today's briefing, then pick your rabbit hole.",
    "coincompass": "Market context plus the analysis behind the moves.",
    "privacy": "Everything else Digital Infohub publishes.",
    "tool": "More free browser tools are waiting in the suite.",
    "post": "Related guides, tools and analysis on the same subject.",
    "news": "The story behind a headline is usually a guide away.",
    "quiz": "A score is useful. Knowing what to read next is better.",
    "app": "Home screen, offline pages, no app store.",
    "extension": "News, markets and weather without leaving your work.",
}

SOCIALS = [
    ("Facebook", "https://www.facebook.com/digitalinfohubnet",
     '<path d="M14 8h3V4h-3c-2.8 0-5 2.2-5 5v3H6v4h3v8h4v-8h3l1-4h-4V9c0-.6.4-1 1-1Z"/>'),
    ("Instagram", "https://www.instagram.com/digital_infohub/",
     '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/>'),
    ("TikTok", "https://www.tiktok.com/@digitalinfohubnet",
     '<path d="M15 4v9.5a4.5 4.5 0 1 1-4-4.47"/><path d="M15 4c.6 2.3 2.2 3.9 5 4.2"/>'),
    ("LinkedIn", "https://www.linkedin.com/company/digitalinfohub",
     '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 10v6.5"/><circle cx="7.5" cy="7.4" r="1.1" fill="currentColor" stroke="none"/><path d="M11.5 16.5V10"/><path d="M11.5 12.7c0-1.6 1-2.7 2.5-2.7s2.5 1.1 2.5 2.7v3.8"/>'),
    ("YouTube", "https://www.youtube.com/@digitalinfohubnet",
     '<rect x="2.5" y="6" width="19" height="12" rx="4"/><path d="m10.5 9.5 4.5 2.5-4.5 2.5Z" fill="currentColor" stroke="none"/>'),
    ("Bluesky", "https://bsky.app/profile/digitalinfohub.bsky.social",
     '<path d="M5 6c2.5.5 5 2.4 7 4.8C14 8.4 16.5 6.5 19 6c0 0 .6 4.7-.6 6.8-.9 1.6-2.6 2.3-4.1 2.1 2 .7 3.6 2 2.2 4.1-1.7 2.4-4.4 1-5.5-1.2-1.1 2.2-3.8 3.6-5.5 1.2-1.4-2.1.2-3.4 2.2-4.1-1.5.2-3.2-.5-4.1-2.1C4.4 10.7 5 6 5 6Z"/>'),
]


def _social_icon(path: str) -> str:
    return ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
            f'{path}</svg>')


def social_html() -> str:
    links = "\n".join(
        f'      <a class="dih-social-link" href="{url}" target="_blank" '
        f'rel="noopener noreferrer" aria-label="Digital Infohub on {name}" title="{name}">'
        f'{_social_icon(path)}<span>{name}</span></a>'
        for name, url, path in SOCIALS
    )
    return f"""<section class="dih-follow" aria-labelledby="dihFollowTitle">
  <div class="dih-follow-copy">
    <h3 id="dihFollowTitle">Stay connected with Digital Infohub.</h3>
    <p>Follow us for new tools, technology updates, creative projects, games and useful digital discoveries.</p>
  </div>
  <div class="dih-social">
{links}
  </div>
</section>"""


def partners_html() -> str:
    """One lightweight partner shelf, used in the footer on every page.

    Contextual cards on relevant pages carry the longer copy; this keeps both
    partners reachable without repeating a sales pitch on every article.
    """
    return """<section class="dih-partners" aria-labelledby="dihPartnersTitle">
  <div class="dih-partners-head">
    <h3 id="dihPartnersTitle">Our partners</h3>
    <p>Independent projects we support. Some links are sponsored.</p>
  </div>
  <div class="dih-partners-grid">
    <a class="dih-partner" href="https://www.etsy.com/uk/shop/RMDeluxe" target="_blank" rel="sponsored nofollow noopener noreferrer">
      <span class="dih-partner-icon" aria-hidden="true">💎</span>
      <span class="dih-partner-copy"><strong>RMDeluxe</strong><span>Handmade jewellery from a UK-based creative duo.</span></span>
      <span class="dih-partner-cta">Visit shop →</span>
    </a>
    <a class="dih-partner" href="https://savegrowlab.co.uk/" target="_blank" rel="sponsored nofollow noopener noreferrer">
      <span class="dih-partner-icon" aria-hidden="true">📊</span>
      <span class="dih-partner-copy"><strong>SaveGrow Lab</strong><span>Free savings, budgeting and money-learning tools.</span></span>
      <span class="dih-partner-cta">Explore →</span>
    </a>
  </div>
</section>"""


def sponsor_html(kind: str = "creative") -> str:
    """A fuller, clearly labelled sponsor card for relevant page families."""
    if kind == "money":
        return """<!-- DIH:SPONSOR -->
<section class="dih-sponsor" aria-labelledby="dihSponsorTitle">
  <div class="dih-sponsor-copy">
    <span class="dih-sponsor-label">Sponsored · SaveGrow Lab</span>
    <h2 id="dihSponsorTitle">Make smarter money decisions with SaveGrow Lab</h2>
    <p>Explore practical savings calculators, simple budgeting tools, travel planning and straightforward financial education. Build better money habits with accessible tools designed for everyday decisions.</p>
    <p class="dih-sponsor-note">Educational tools only. SaveGrow Lab does not provide personalised financial advice.</p>
    <a class="dih-btn dih-btn-primary" href="https://savegrowlab.co.uk/" target="_blank" rel="sponsored nofollow noopener noreferrer">Explore SaveGrow Lab →</a>
  </div>
  <div class="dih-sponsor-art" aria-hidden="true"><span>📊</span><span>🎯</span><span>💸</span></div>
</section>
<!-- /DIH:SPONSOR -->"""
    return """<!-- DIH:SPONSOR -->
<section class="dih-sponsor" aria-labelledby="dihSponsorTitle">
  <div class="dih-sponsor-copy">
    <span class="dih-sponsor-label">Sponsored · RMDeluxe</span>
    <h2 id="dihSponsorTitle">Discover RMDeluxe</h2>
    <p>Explore handmade jewellery created by a UK-based creative duo. Browse distinctive earrings and vintage-inspired bracelets, with pieces that make thoughtful gifts or add something different to your everyday style.</p>
    <p class="dih-sponsor-note">A small UK shop, linked as a paid partner placement.</p>
    <a class="dih-btn dih-btn-primary" href="https://www.etsy.com/uk/shop/RMDeluxe" target="_blank" rel="sponsored nofollow noopener noreferrer">Explore RMDeluxe →</a>
  </div>
  <div class="dih-sponsor-art" aria-hidden="true"><span>✨</span><span>💎</span><span>🎁</span></div>
</section>
<!-- /DIH:SPONSOR -->"""


def header_html(prefix: str = "") -> str:
    """Shared sticky header. `prefix` is kept for future relative-path use."""
    nav = "\n".join(
        f'      <a class="dih-link" href="{href}">{escape(label)}</a>'
        for href, label in NAV
    )
    drawer = "\n".join(
        f'      <a class="dih-drawer-link" href="{href}">{escape(label)}</a>'
        for href, label in DRAWER
    )
    return f"""<!-- DIH:HEADER -->
<header class="dih-header">
  <div class="dih-header-inner">
    <a class="dih-brand" href="/" aria-label="Digital Infohub home">
      <img src="/assets/logo.png" alt="Digital Infohub logo" width="36" height="36">
      <span class="dih-brand-text">Digital <b>Infohub</b></span>
    </a>
    <nav class="dih-nav" data-dih-nav aria-label="Primary navigation">
{nav}
      <button class="dih-link dih-more" type="button" data-dih-more aria-haspopup="dialog" aria-controls="dihDrawer">More</button>
    </nav>
    <div class="dih-actions">
      <a class="dih-icon dih-term" href="/terminal" title="Terminal mode — browse like a shell" aria-label="Open terminal mode">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/></svg>
      </a>
      <button class="dih-icon dih-sound" type="button" data-dih-sound aria-label="Sound on — tap to mute" aria-pressed="true" title="Sound on — tap to mute (Shift+S)">
        <svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>
        <svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>
      </button>
      <button class="dih-icon dih-share" type="button" data-dih-share aria-label="Share this page" title="Share this page">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v13"/><path d="m7 8 5-5 5 5"/></svg>
      </button>
      <button class="dih-icon dih-theme" type="button" data-dih-theme aria-label="Switch theme" title="Switch theme">
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>
      </button>
      <a class="dih-cta" href="/subscribe">Subscribe</a>
      <button class="dih-burger" id="dihBurger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="dihDrawer"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="dih-drawer" id="dihDrawer" aria-label="Site menu">
  <div class="dih-drawer-panel">
    <div class="dih-drawer-grid">
{drawer}
    </div>
    <a class="dih-drawer-cta" href="/subscribe">✉️ Subscribe — weekly tech intel</a>
    <p class="dih-drawer-note">Digital Infohub · Technology, tools and ideas for everyone.</p>
  </div>
</div>
<!-- /DIH:HEADER -->"""


def explore_html(kind: str = "blog") -> str:
    keys = EXPLORE.get(kind, EXPLORE["blog"])
    title = _HEADINGS.get(kind, "Interested in this too?")
    sub = _SUBS.get(kind, "More from Digital Infohub.")
    cards = []
    for href in keys:
        icon, label, desc = TARGETS[href]
        cards.append(
            f'      <a class="dih-explore-card" href="{href}">\n'
            f'        <span class="dih-explore-icon" aria-hidden="true">{icon}</span>\n'
            f'        <strong>{escape(label)}</strong>\n'
            f'        <span>{escape(desc)}</span>\n'
            f'        <em>Explore →</em>\n'
            f'      </a>'
        )
    return f"""<!-- DIH:EXPLORE -->
<section class="dih-explore" aria-labelledby="dihExploreTitle">
  <div class="dih-explore-head">
    <h2 id="dihExploreTitle">{escape(title)}</h2>
    <p>{escape(sub)}</p>
  </div>
  <div class="dih-explore-grid">
{chr(10).join(cards)}
  </div>
</section>
<!-- /DIH:EXPLORE -->"""


def footer_html() -> str:
    return """<!-- DIH:FOOTER -->
<footer class="dih-footer">
  <div class="dih-footer-inner">
    <div class="dih-footer-brand">
      <a class="dih-brand" href="/" aria-label="Digital Infohub home">
        <img src="/assets/logo.png" alt="Digital Infohub logo" width="40" height="40">
        <span class="dih-brand-text">Digital <b>Infohub</b></span>
      </a>
      <p class="dih-footer-tagline">Digital Infohub — Technology, tools and ideas for everyone.</p>
      <p>Free browser tools, plain-language guides, live markets, games and Digi, your AI guide. Independent, free and built to be useful.</p>
      <div class="dih-footer-subscribe">
        <p class="dih-footer-sub-lead">Stay ahead of the digital world.</p>
        <a class="dih-btn dih-btn-primary" href="/subscribe">Subscribe free →</a>
        <small>Technology news, useful tools and practical guides. Free, and you can leave at any time.</small>
      </div>
    </div>
    <div class="dih-footer-col">
      <h3>Explore</h3>
      <a href="/">Home</a>
      <a href="/software">Software</a>
      <a href="/techtopics">Tech Topics</a>
      <a href="/blog">Blog</a>
      <a href="/news">News</a>
      <a href="/techproducts">Tech Products</a>
      <a href="/games">Games</a>
      <a href="/vr">VR</a>
    </div>
    <div class="dih-footer-col">
      <h3>Community</h3>
      <a href="/community/chat">Community chat</a>
      <a href="/community/post">Share a post</a>
      <a href="/quiz">Tech quiz</a>
      <a href="/subscribe">Subscribe</a>
      <a href="/contact">Contact</a>
      <a href="/about">About</a>
      <a href="/digi">Digi AI guide</a>
      <a href="/coincompass">Markets</a>
    </div>
    <div class="dih-footer-col">
      <h3>Information</h3>
      <a href="/privacy-policy">Privacy policy</a>
      <a href="/terms">Terms of use</a>
      <a href="/privacy-policy#cookies">Cookies and advertising</a>
      <a href="/privacy-policy#affiliates">Affiliate disclosure</a>
      <a href="/advertise">Advertise</a>
      <a href="/services">Services</a>
      <a href="/about#editorial">Editorial approach</a>
      <a href="/contact">Contact</a>
      <a href="/sitemap.xml">Sitemap</a>
    </div>
  </div>
  <div class="dih-footer-partners">
""" + partners_html() + """
  </div>
  <div class="dih-footer-social-wrap">
""" + social_html() + """
  </div>
  <div class="dih-footer-bottom">
    <span>© 2026 Digital Infohub · Independent technology publication</span>
    <nav aria-label="Footer links">
      <a href="/blog">Blog</a>
      <a href="/techtopics">Tech Topics</a>
      <a href="/software">Tools</a>
      <a href="/games">Games</a>
      <a href="/vr">VR</a>
      <a href="/subscribe">Subscribe</a>
      <a href="/contact">Contact</a>
      <a href="/sitemap.xml">Sitemap</a>
    </nav>
  </div>
</footer>
<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/786faf31cebebf2392e5aaf4c1229cce"></script>
<div id="container-786faf31cebebf2392e5aaf4c1229cce"></div>
<!-- /DIH:FOOTER -->"""


def script_tag() -> str:
    # Versioned so a cached copy cannot keep the old, page-wide language
    # behaviour alive after the script changed (assets/site.js).
    return ('<script src="/assets/site.js?v=20270319" defer></script>\n'
            '<script src="/assets/ads-init.js?v=20270317" defer></script>')


# ===========================================================================
# Chrome v3 — one 64px glass header, a four-column mega menu, a categorised
# mobile drawer and a footer with a revenue strip. These definitions sit last
# in the module, so apply_site.py, build_topics.py and build_post.py pick them
# up without a second import.
# ===========================================================================

MEGA_COLUMNS = [
    ("Explore hub", "Read, learn, compare", [
        ("/software", "Software & Tools", "60+ free browser tools", "🛠️"),
        ("/techtopics", "Tech Topics Guides", "35+ plain-language guides", "🧠"),
        ("/blog", "Blog & Analysis", "Sharp takes on tech and markets", "📝"),
        ("/techproducts", "Tech Products", "Buying guides that respect money", "📦"),
        ("/shop", "Shop — Paid Downloads", "Software from the Digital Infohub Gumroad shop", "🛍️"),
    ]),
    ("AI & interactive", "Ask, play, experiment", [
        ("/digi", "Digi AI Assistant", "Answers with links back into the hub", "✨"),
        ("/games", "Pixel Palace Games", "13 quick arcade games", "🎮"),
        ("/vr", "VR & WebXR Spaces", "5 immersive spaces", "🥽"),
        ("/quiz", "Tech Quizzes", "Test what you just read", "🎯"),
        ("/terminal", "Terminal Mode", "Browse the hub like a shell", "⌨️"),
    ]),
    ("Live & community", "What is moving now", [
        ("/news", "World & Tech News", "Live headlines in two lanes", "📰"),
        ("/coincompass", "CoinCompass Markets", "Live prices and context", "📈"),
        ("/community/post", "Community Feed", "Post without an account", "💬"),
        ("/community/chat", "Hub Lounge Live Chat", "Five rooms, real people", "🔥"),
        ("/terminal#interest", "Most Opened Pages", "The hub's own top board", "🏆"),
    ]),
    ("Business & apps", "Work with the hub", [
        ("/advertise", "Advertise With Us", "Homepage listings from £100/yr", "📣"),
        ("/services", "Digital Services", "Hosting, design and social", "🧰"),
        ("/app", "Install Home-Screen App", "Offline pages in one tap", "📲"),
        ("/extension", "Chrome Extension", "News, markets and tools", "🧩"),
        ("/about", "About", "Who builds this and why", "👋"),
        ("/contact", "Contact", "Questions and enquiries", "✉️"),
    ]),
]


def _mega_html() -> str:
    cols = []
    for title, sub, links in MEGA_COLUMNS:
        items = "\n".join(
            f'          <a class="dih-mega-link" href="{href}">\n'
            f'            <span class="dih-mega-ico" aria-hidden="true">{icon}</span>\n'
            f'            <span class="dih-mega-copy"><strong>{escape(label)}</strong><em>{escape(desc)}</em></span>\n'
            f'          </a>'
            for href, label, desc, icon in links
        )
        cols.append(
            f'        <div class="dih-mega-col">\n'
            f'          <h3>{escape(title)}</h3>\n'
            f'          <p>{escape(sub)}</p>\n'
            f'{items}\n'
            f'        </div>'
        )
    return "\n".join(cols)


def _drawer_groups() -> str:
    groups = []
    for i, (title, _sub, links) in enumerate(MEGA_COLUMNS):
        items = "\n".join(
            f'            <a href="{href}">{icon} <span>{escape(label)}</span></a>'
            for href, label, _desc, icon in links
        )
        open_attr = " open" if i == 0 else ""
        groups.append(
            f'        <details class="dih-acc"{open_attr}>\n'
            f'          <summary>{escape(title)}<span aria-hidden="true">▾</span></summary>\n'
            f'          <div class="dih-acc-body">\n{items}\n          </div>\n'
            f'        </details>'
        )
    return "\n".join(groups)


def header_html(prefix: str = "") -> str:  # noqa: F811 — v3 replaces the drawer wall
    """Shared sticky glass header with a mega menu and a categorised drawer."""
    nav = "\n".join(
        f'        <a class="dih-link" href="{href}">{escape(label)}</a>'
        for href, label in NAV
    )
    return f"""<!-- DIH:HEADER -->
<header class="dih-header">
  <div class="dih-header-inner">
    <a class="dih-brand" href="/" aria-label="Digital Infohub home">
      <img src="/assets/logo.png" alt="Digital Infohub logo" width="32" height="32">
      <span class="dih-brand-text">Digital <b>Infohub</b></span>
    </a>
    <nav class="dih-nav" data-dih-nav aria-label="Primary navigation">
{nav}
      <button class="dih-link dih-more" type="button" data-dih-mega-toggle aria-haspopup="true" aria-expanded="false" aria-controls="dihMega">More <span class="dih-more-caret" aria-hidden="true">▾</span></button>
    </nav>
    <div class="dih-actions">
      <button class="dih-icon dih-search-btn" type="button" aria-label="Search Digital Infohub (Command K)" title="Search the hub (⌘K)" data-dih-search-open>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
        <kbd class="dih-cmdk" aria-hidden="true">⌘K</kbd>
      </button>
      <button class="dih-icon dih-save-btn" type="button" aria-pressed="false" aria-label="Save this page" title="Save this page">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.1L12 17l-5.6 3 1.3-6.1L3 9.6l6.3-.7L12 3Z"/></svg>
      </button>
      <a class="dih-icon dih-term" href="/terminal" title="Terminal mode — browse like a shell" aria-label="Open terminal mode">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/></svg>
      </a>
      <button class="dih-icon dih-theme" type="button" data-dih-theme aria-label="Switch theme" title="Switch theme">
        <svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.6 6.6 0 0 0 9.8 9.8Z"/></svg>
      </button>
      <a class="dih-cta" href="/subscribe">Subscribe</a>
      <button class="dih-burger" id="dihBurger" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="dihDrawer"><span></span><span></span><span></span></button>
    </div>
  </div>
  <div class="dih-mega" id="dihMega" hidden>
    <div class="dih-mega-panel" role="group" aria-label="All sections">
      <div class="dih-mega-grid">
{_mega_html()}
      </div>
      <div class="dih-mega-foot">
        <span>60+ free tools · 35+ guides · 13 games · 5 WebXR spaces</span>
        <a href="/services">Digital Services →</a>
        <a href="/advertise">Advertise →</a>
      </div>
    </div>
  </div>
</header>
<div class="dih-drawer" id="dihDrawer" aria-label="Site menu">
  <div class="dih-drawer-panel">
    <div class="dih-drawer-top">
      <a class="dih-brand" href="/" aria-label="Digital Infohub home">
        <img src="/assets/logo.png" alt="Digital Infohub logo" width="28" height="28">
        <span class="dih-brand-text">Digital <b>Infohub</b></span>
      </a>
      <button class="dih-drawer-x" type="button" data-dih-close aria-label="Close menu">✕</button>
    </div>
    <nav class="dih-drawer-acc" aria-label="All sections">
{_drawer_groups()}
    </nav>
    <div class="dih-drawer-sub">
      <button type="button" class="dih-drawer-link" data-dih-search-open>🔎 Search the hub</button>
      <a class="dih-drawer-link" href="/settings">⚙️ Settings &amp; feed</a>
    </div>
    <a class="dih-drawer-cta" href="/subscribe">✉️ Subscribe — weekly tech intel</a>
    <p class="dih-drawer-note">Digital Infohub · Technology, tools and ideas for everyone.</p>
  </div>
</div>
<!-- /DIH:HEADER -->"""


def footer_html() -> str:  # noqa: F811 — v3 adds the revenue strip, one Contact link
    return """<!-- DIH:FOOTER -->
<footer class="dih-footer">
  <div class="dih-footer-inner">
    <div class="dih-footer-brand">
      <a class="dih-brand" href="/" aria-label="Digital Infohub home">
        <img src="/assets/logo.png" alt="Digital Infohub logo" width="40" height="40">
        <span class="dih-brand-text">Digital <b>Infohub</b></span>
      </a>
      <p class="dih-footer-tagline">Digital Infohub — focused tech search, free browser tools and plain guides.</p>
      <p>60+ free browser tools, 35+ plain-language guides, 13 games, 5 WebXR spaces, live markets, news and Digi — your AI guide. Independent, free and built to be useful.</p>
      <div class="dih-footer-subscribe">
        <p class="dih-footer-sub-lead">One email a week. The hub in your pocket.</p>
        <a class="dih-btn dih-btn-primary" href="/subscribe">Subscribe free →</a>
        <small>1 weekly digest · top AI and tech shifts · zero spam. Leave at any time.</small>
      </div>
    </div>
    <div class="dih-footer-col">
      <h3>Explore</h3>
      <a href="/">Home</a>
      <a href="/software">Software</a>
      <a href="/techtopics">Tech Topics</a>
      <a href="/blog">Blog</a>
      <a href="/news">News</a>
      <a href="/techproducts">Tech Products</a>
      <a href="/shop">Shop</a>
      <a href="/games">Games</a>
      <a href="/vr">VR</a>
    </div>
    <div class="dih-footer-col">
      <h3>Community</h3>
      <a href="/community/post">Community feed</a>
      <a href="/community/chat">Hub Lounge chat</a>
      <a href="/quiz">Tech quizzes</a>
      <a href="/digi">Digi AI guide</a>
      <a href="/terminal">Terminal mode</a>
      <a href="/coincompass">Markets</a>
      <a href="/subscribe">Subscribe</a>
    </div>
    <div class="dih-footer-col">
      <h3>Information</h3>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
      <a href="/privacy-policy">Privacy policy</a>
      <a href="/terms">Terms of use</a>
      <a href="/privacy-policy#cookies">Cookies and advertising</a>
      <a href="/privacy-policy#affiliates">Affiliate disclosure</a>
      <a href="/about#editorial">Editorial approach</a>
      <a href="/sitemap.xml">Sitemap</a>
    </div>
  </div>
  <div class="dih-revenue-strip" aria-labelledby="dihRevenueTitle">
    <div class="dih-revenue-copy">
      <h3 id="dihRevenueTitle">Work with the hub</h3>
      <p>Reach a tech audience that reads carefully, or get a fixed-price digital service delivered.</p>
    </div>
    <div class="dih-revenue-actions">
      <a class="dih-revenue-card" href="/advertise">
        <span aria-hidden="true">📣</span>
        <strong>Advertise with us</strong>
        <em>Homepage listing or banner from £100/year →</em>
      </a>
      <a class="dih-revenue-card" href="/services">
        <span aria-hidden="true">🧰</span>
        <strong>Digital services</strong>
        <em>Hosting, design and social media, fixed price →</em>
      </a>
      <a class="dih-revenue-card" href="https://www.paypal.com/ncp/payment/T7DTEU8HG54PJ" target="_blank" rel="noopener noreferrer">
        <span aria-hidden="true">💛</span>
        <strong>Support the hub</strong>
        <em>Love the free tools? Tip via PayPal →</em>
      </a>
    </div>
  </div>
  <div class="dih-footer-partners">
""" + partners_html() + """
  </div>
  <div class="dih-footer-social-wrap">
""" + social_html() + """
  </div>
  <div class="dih-footer-bottom">
    <span>© 2026 Digital Infohub · Independent technology publication</span>
    <nav aria-label="Footer links">
      <a href="/blog">Blog</a>
      <a href="/techtopics">Tech Topics</a>
      <a href="/software">Tools</a>
      <a href="/games">Games</a>
      <a href="/vr">VR</a>
      <a href="/about">About</a>
      <a href="/contact">Contact</a>
      <a href="/sitemap.xml">Sitemap</a>
    </nav>
  </div>
</footer>
<!-- /DIH:FOOTER -->"""


def script_tag() -> str:  # noqa: F811 — v3 adds the chrome controller
    return ('<script src="/assets/site.js?v=20270319" defer></script>\n'
            '<script src="/assets/chrome.js?v=20270310" defer></script>\n'
            '<script src="/assets/ads-init.js?v=20270317" defer></script>')
