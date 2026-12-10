#!/usr/bin/env python3
"""Shared site chrome (header, footer, explore block) for Digital Infohub.

Imported by apply_site.py, build_topics.py and build_post.py so every page
family renders exactly the same navigation, footer and design assets.
"""
from html import escape

SITE = "https://digitalinfohub.net"

NAV = [
    ("/", "Home"),
    ("/software", "Software"),
    ("/techtopics", "Guides"),
    ("/blog", "Blog"),
    ("/techproducts", "Tech Products"),
    ("/games", "Games"),
    ("/vr", "VR"),
    ("/news", "News"),
]

DRAWER_EXTRA = [
    ("/coincompass", "Markets"),
    ("/quiz", "Tech Quiz"),
    ("/community", "Community"),
    ("/search", "Search"),
    ("/about", "About"),
    ("/services", "Services"),
    ("/advertise", "Advertise"),
    ("/contact", "Contact"),
]

TARGETS = {
    "/": ("🏠", "Homepage", "Today's tech briefing, tools and market pulse."),
    "/blog": ("📝", "Blog & analysis", "Deep dives on AI, hardware, markets and digital culture."),
    "/techtopics": ("🔬", "Tech Topics", "Plain-language guides to the technology shaping business."),
    "/software": ("🛠️", "Software & tools", "Free AI assistants and browser utilities, many of which run locally."),
    "/techproducts": ("💻", "Tech Products", "Hands-on buying guidance for work, creativity and play."),
    "/games": ("🎮", "Pixel Palace", "Free arcade games, playable on desktop and mobile."),
    "/vr": ("🥽", "VR Hub", "VR guides, browser experiences and honest compatibility checks."),
    "/virtualreality": ("🥽", "Virtual reality guide", "How VR works, what it is useful for and what still holds it back."),
    "/augmentedreality": ("📱", "Augmented reality guide", "How AR overlays the real world and where it is already useful."),
    "/coincompass": ("🧭", "CoinCompass", "Track crypto and market context in one place."),
    "/news": ("📰", "Tech News", "Live headlines from the industry, updated through the day."),
    "/quiz": ("🎯", "Tech Quiz", "Six quick quizzes with a grade for every topic."),
    "/community": ("🌐", "Community", "Follow Digital Infohub, subscribe and join the conversation."),
    "/search": ("🔎", "Search", "Find a tool, guide, article or game."),
    "/subscribe": ("✉️", "Subscribe", "Weekly tech intelligence in your inbox, free."),
    "/about": ("ℹ️", "About", "Who builds Digital Infohub and why."),
    "/services": ("🧰", "Services", "Automation, AI integration and custom builds."),
    "/advertise": ("📣", "Advertise", "Reach an audience of tech professionals and founders."),
    "/contact": ("✉️", "Contact", "Send a question, correction or partnership note."),
    "/privacy-policy": ("🔒", "Privacy", "How Digital Infohub handles your data."),
}

EXPLORE = {
    "blog": ["/techtopics", "/software", "/games", "/subscribe"],
    "techtopics": ["/blog", "/software", "/techproducts", "/quiz", "/news", "/vr"],
    "software": ["/blog", "/techtopics", "/games", "/news"],
    "software-detail": ["/software", "/blog", "/techtopics", "/games"],
    "techproducts": ["/blog", "/software", "/techtopics", "/games"],
    "games": ["/software", "/games", "/vr", "/techtopics"],
    "about": ["/services", "/blog", "/advertise", "/subscribe"],
    "services": ["/about", "/software", "/advertise", "/contact"],
    "advertise": ["/services", "/about", "/subscribe", "/contact"],
    "subscribe": ["/blog", "/techtopics", "/software", "/community"],
    "coincompass": ["/blog", "/techtopics", "/software", "/news"],
    "news": ["/quiz", "/blog", "/techtopics", "/subscribe"],
    "quiz": ["/techtopics", "/news", "/blog", "/software"],
    "privacy": ["/about", "/subscribe", "/blog", "/contact"],
    "tool": ["/software", "/blog", "/techtopics", "/news"],
    "post": ["/blog", "/techtopics", "/software", "/subscribe"],
    "vr": ["/virtualreality", "/games", "/augmentedreality", "/news"],
    "community": ["/subscribe", "/quiz", "/blog", "/games"],
    "search": ["/techtopics", "/software", "/blog", "/games"],
}

_HEADINGS = {
    "blog": "Interested in this too?",
    "techtopics": "Interested in this too?",
    "software": "Interested in this too?",
    "software-detail": "Interested in this too?",
    "techproducts": "Interested in this too?",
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
    "vr": "Interested in this too?",
    "community": "Interested in this too?",
    "search": "Interested in this too?",
}

_SUBS = {
    "blog": "Related guides, tools and practical next steps from the hub.",
    "techtopics": "Use the guide, then try a tool or test your understanding.",
    "software": "More free tools with no account and no install; local tools keep files on your device.",
    "software-detail": "Every tool in the suite is free and runs in your browser.",
    "techproducts": "Product guides, industry analysis and tools worth your time.",
    "games": "Guides, tools and another five-minute break.",
    "about": "The rest of the hub, one click away.",
    "services": "See how we work, who we work with and what we build.",
    "advertise": "Audience, formats and the stories that perform.",
    "subscribe": "Start with the weekly briefing, then pick your next read.",
    "coincompass": "Market context plus the analysis behind the moves.",
    "privacy": "Everything else Digital Infohub publishes.",
    "tool": "More browser tools are waiting in the suite.",
    "post": "Related guides, tools and analysis from the hub.",
    "news": "The story behind the headline is usually a guide away.",
    "quiz": "A score is useful. Knowing what to read next is better.",
    "vr": "Go deeper on immersive computing, or take a break in the arcade.",
    "community": "Follow the hub and find something useful to do next.",
    "search": "Browse the most useful places in the hub.",
}

SOCIAL = [
    ("Facebook", "https://www.facebook.com/digitalinfohubnet", "M14 8h3V4h-3c-3 0-5 2-5 5v3H6v4h3v8h4v-8h3l1-4h-4V9c0-.7.3-1 1-1z"),
    ("Instagram", "https://www.instagram.com/digital_infohub/", "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7Zm5 3a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.5-.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2Z"),
    ("TikTok", "https://www.tiktok.com/@digitalinfohubnet", "M14 3h4c.2 2.1 1.5 3.5 3.5 3.7v4c-1.5 0-2.8-.4-3.9-1.2v5.9a5.9 5.9 0 1 1-5.1-5.8v4a2.3 2.3 0 1 0 1.5 2.2V3Z"),
    ("LinkedIn", "https://www.linkedin.com/company/digitalinfohub", "M4.5 3A1.5 1.5 0 1 0 4.5 6a1.5 1.5 0 0 0 0-3ZM3 8h3v13H3V8Zm5 0h2.9v1.8h.1c.4-.7 1.5-1.9 3.5-1.9 3.7 0 4.4 2.4 4.4 5.5V21h-3v-6.8c0-1.6-.1-3.7-2.2-3.7-2 0-2.3 1.6-2.3 3.6V21H8V8Z"),
    ("YouTube", "https://www.youtube.com/@digitalinfohubnet", "M21.6 7.2a2.8 2.8 0 0 0-2-2C17.8 4.8 12 4.8 12 4.8s-5.8 0-7.6.4a2.8 2.8 0 0 0-2 2C2 9 2 12 2 12s0 3 .4 4.8a2.8 2.8 0 0 0 2 2c1.8.4 7.6.4 7.6.4s5.8 0 7.6-.4a2.8 2.8 0 0 0 2-2C22 15 22 12 22 12s0-3-.4-4.8ZM10 15.5v-7l6 3.5-6 3.5Z"),
    ("Bluesky", "https://bsky.app/profile/digitalinfohub.bsky.social", "M12 10.2C10.8 7.8 7.4 4.5 4.7 3.2c-.8-.4-1.2 0-1.2.8v5.3c0 .7.5 1.5 1.1 1.8 1.6.8 5.7 1.4 7.4 1.4-1.7 0-5.8.6-7.4 1.4-.6.3-1.1 1.1-1.1 1.8V21c0 .8.4 1.2 1.2.8 2.7-1.3 6.1-4.6 7.3-7 1.2 2.4 4.6 5.7 7.3 7 .8.4 1.2 0 1.2-.8v-5.3c0-.7-.5-1.5-1.1-1.8-1.6-.8-5.7-1.4-7.4-1.4 1.7 0 5.8-.6 7.4-1.4.6-.3 1.1-1.1 1.1-1.8V4c0-.8-.4-1.2-1.2-.8-2.7 1.3-6.1 4.6-7.3 7Z"),
]


def social_icons() -> str:
    links = []
    for label, href, path in SOCIAL:
        links.append(
            f'<a class="dih-social-link" href="{href}" target="_blank" rel="noopener noreferrer" '
            f'aria-label="Digital Infohub on {escape(label)}" title="{escape(label)}">'
            f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{path}"></path></svg>'
            f'<span class="dih-sr">{escape(label)}</span></a>'
        )
    return "\n".join(links)


def header_html(prefix: str = "") -> str:
    """Shared sticky header. `prefix` is kept for future relative-path use."""
    nav = "\n".join(
        f'      <a class="dih-link" href="{href}">{escape(label)}</a>'
        for href, label in NAV
    )
    drawer = "\n".join(
        f'      <a class="dih-drawer-link" href="{href}">{escape(label)}</a>'
        for href, label in NAV
    )
    extras = "\n".join(
        f'      <a class="dih-drawer-link" href="{href}">{escape(label)}</a>'
        for href, label in DRAWER_EXTRA
    )
    extras += '\n      <button class="dih-drawer-link" type="button" data-dih-digi>💬 Ask Digi</button>'
    return f"""<!-- DIH:HEADER -->
<a class="dih-skip" href="#dihMain">Skip to main content</a>
<header class="dih-header">
  <div class="dih-header-inner">
    <a class="dih-brand" href="/" aria-label="Digital Infohub home">
      <img src="/assets/logo.png" alt="Digital Infohub logo" width="36" height="36">
      <span class="dih-brand-text">Digital <b>Infohub</b></span>
    </a>
    <nav class="dih-nav" data-dih-nav aria-label="Primary navigation">
{nav}
    </nav>
    <div class="dih-actions">
      <button class="dih-icon dih-search-trigger" type="button" data-dih-search aria-label="Search Digital Infohub" title="Search (press /)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m16.5 16.5 4 4"></path></svg>
      </button>
      <a class="dih-tools" href="/software" title="Free browser tools" aria-label="Free browser tools">⚡<span>Tools</span></a>
      <button class="dih-icon" type="button" data-dih-theme aria-label="Switch theme" title="Switch theme">☀</button>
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
    <div class="dih-drawer-sub">
{extras}
    </div>
    <a class="dih-drawer-cta" href="/subscribe">✉️ Subscribe — weekly tech intel</a>
    <p class="dih-drawer-note">Digital Infohub · Technology, tools and ideas for everyone.</p>
  </div>
</div>
<!-- /DIH:HEADER -->"""


def _partner_card(kind: str) -> str:
    if kind in {"blog", "post", "techproducts"}:
        return """<aside class="dih-partner" aria-label="Sponsored partner: RMDeluxe">
  <div class="dih-partner-mark dih-partner-mark--jewellery" aria-hidden="true"><span>◈</span><span>◇</span><span>◈</span></div>
  <div class="dih-partner-body">
    <span class="dih-partner-label">Sponsored partner</span>
    <strong>Discover RMDeluxe</strong>
    <p>Explore handmade jewellery created by a UK-based creative duo. Browse distinctive earrings and vintage-inspired bracelets, with pieces that make thoughtful gifts or add something different to your everyday style.</p>
  </div>
  <a class="dih-partner-link" href="https://www.etsy.com/uk/shop/RMDeluxe" target="_blank" rel="sponsored noopener noreferrer">Explore RMDeluxe →</a>
</aside>"""
    if kind in {"software", "software-detail", "tool", "coincompass", "subscribe"}:
        return """<aside class="dih-partner" aria-label="Sponsored partner: SaveGrow Lab">
  <div class="dih-partner-mark dih-partner-mark--finance" aria-hidden="true"><span>＋</span><span>＝</span><span>↗</span></div>
  <div class="dih-partner-body">
    <span class="dih-partner-label">Sponsored partner</span>
    <strong>Make smarter money decisions with SaveGrow Lab</strong>
    <p>Explore practical savings calculators, simple budgeting tools, travel planning and straightforward financial education. Build better money habits with accessible tools designed for everyday decisions.</p>
  </div>
  <a class="dih-partner-link" href="https://savegrowlab.co.uk/" target="_blank" rel="sponsored noopener noreferrer">Explore SaveGrow Lab →</a>
</aside>"""
    return ""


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
    partner = _partner_card(kind)
    return f"""<!-- DIH:EXPLORE -->
<section class="dih-explore" aria-labelledby="dihExploreTitle">
  <div class="dih-explore-head">
    <h2 id="dihExploreTitle">{escape(title)}</h2>
    <p>{escape(sub)}</p>
  </div>
  <div class="dih-explore-grid">
{chr(10).join(cards)}
  </div>
  {partner}
</section>
<!-- /DIH:EXPLORE -->"""


def footer_html() -> str:
    return f"""<!-- DIH:FOOTER -->
<footer class="dih-footer">
  <div class="dih-footer-inner">
    <div class="dih-footer-brand">
      <a class="dih-brand" href="/" aria-label="Digital Infohub home">
        <img src="/assets/logo.png" alt="Digital Infohub logo" width="40" height="40">
        <span class="dih-brand-text">Digital <b>Infohub</b></span>
      </a>
      <p>Digital Infohub — Technology, tools and ideas for everyone. Independent guides, working browser tools, free games and a clear view of what comes next.</p>
      <span class="dih-pill"><span class="dih-dot"></span> Updated daily</span>
      <div class="dih-social" aria-label="Follow Digital Infohub">
{social_icons()}
      </div>
    </div>
    <div class="dih-footer-col">
      <h3>Explore</h3>
      <a href="/">Home</a>
      <a href="/software">Software</a>
      <a href="/techtopics">Guides</a>
      <a href="/blog">Blog</a>
      <a href="/techproducts">Tech Products</a>
      <a href="/games">Games</a>
      <a href="/vr">VR Hub</a>
      <a href="/news">News</a>
    </div>
    <div class="dih-footer-col">
      <h3>Community</h3>
      <a href="/community">Community</a>
      <a href="/subscribe">Subscribe</a>
      <a href="/contact">Contact</a>
      <a href="/about">About</a>
      <a href="/services">Services</a>
      <a href="/advertise">Advertise</a>
      <a href="/quiz">Tech quiz</a>
      <a href="/search">Search</a>
    </div>
    <div class="dih-footer-col">
      <h3>Our partners</h3>
      <a href="https://www.etsy.com/uk/shop/RMDeluxe" target="_blank" rel="sponsored noopener noreferrer">RMDeluxe</a>
      <a href="https://savegrowlab.co.uk/" target="_blank" rel="sponsored noopener noreferrer">SaveGrow Lab</a>
      <h3 class="dih-footer-subhead">Information</h3>
      <a href="/privacy-policy">Privacy Policy</a>
      <a href="/cookie-policy">Cookie Policy</a>
      <a href="/terms">Terms</a>
      <a href="/affiliate-disclosure">Affiliate Disclosure</a>
    </div>
    <div class="dih-footer-col dih-footer-cta">
      <h3>Stay ahead</h3>
      <p>One email a week: the technology stories, tools and ideas that actually matter.</p>
      <a class="dih-btn dih-btn-primary" href="/subscribe">Subscribe free</a>
      <p class="dih-footer-small">Free. No spam. Unsubscribe anytime.</p>
    </div>
  </div>
  <div class="dih-footer-bottom">
    <span>© 2026 Digital Infohub · Technology, tools and ideas for everyone.</span>
    <nav aria-label="Footer links">
      <a href="/sitemap.xml">Sitemap</a>
      <a href="/privacy-policy">Privacy</a>
      <a href="/contact">Contact</a>
    </nav>
  </div>
</footer>
<div class="dih-ad-slot dih-adsense" aria-label="Sponsored">
  <span class="dih-ad-label">Sponsored</span>
  <ins class="adsbygoogle" style="display:block" data-ad-client="ca-pub-5443646750699471" data-ad-slot="8451723433" data-ad-format="auto" data-full-width-responsive="true"></ins>
  <script>(adsbygoogle = window.adsbygoogle || []).push({{}});</script>
</div>
<aside class="dih-ad-slot" aria-label="Advertisement">
  <span class="dih-ad-label">Advertisement</span>
  <div id="container-786faf31cebebf2392e5aaf4c1229cce"></div>
</aside>
<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/786faf31cebebf2392e5aaf4c1229cce"></script>
<!-- /DIH:FOOTER -->"""


def script_tag() -> str:
    return '<script src="/assets/site.js" defer></script>'
