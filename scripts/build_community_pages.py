#!/usr/bin/env python3
"""Build the two dedicated community pages.

    python3 scripts/build_community_pages.py

Writes community/chat.html and community/post.html. Both pages share the site
chrome from scripts/chrome.py (one header, one footer, one design system) and
load assets/community-pages.js, which renders the shared feed and the five
chat rooms from the community API. Content is filled in by the browser, so
these files are a shell and can be rebuilt at any time.

Never hand-edit community/chat.html or community/post.html: edit the markup in
this file (or the page CSS/JS) and run it again.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from chrome import SITE, footer_html, header_html, script_tag  # noqa: E402

OUT = ROOT / "community"

BOOT = (
    "<script>try{var t=localStorage.getItem('dih_theme')||'dark';"
    "document.documentElement.setAttribute('data-theme',t);"
    "document.documentElement.setAttribute('data-dih','');}"
    "catch(e){document.documentElement.setAttribute('data-dih','');}</script>"
)


def esc(text: str) -> str:
    return (text or "").replace("&", "&amp;").replace('"', "&quot;").replace("<", "&lt;")


def head(title: str, desc: str, path: str, schema_type: str, schema_extra: dict) -> str:
    url = f"{SITE}{path}"
    graph = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": f"{SITE}/#organization",
                "name": "Digital Infohub",
                "url": f"{SITE}/",
                "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/icon-512.png",
                         "width": 512, "height": 512},
            },
            {
                "@type": "WebSite",
                "@id": f"{SITE}/#website",
                "url": f"{SITE}/",
                "name": "Digital Infohub",
                "publisher": {"@id": f"{SITE}/#organization"},
                "inLanguage": "en",
            },
            {
                "@type": schema_type,
                "@id": f"{url}#webpage",
                "url": url,
                "name": title,
                "description": desc,
                "isPartOf": {"@id": f"{SITE}/#website"},
                "isAccessibleForFree": True,
                "inLanguage": ["en"],
                **schema_extra,
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                    {"@type": "ListItem", "position": 2, "name": "Community",
                     "item": f"{SITE}/community/chat"},
                    {"@type": "ListItem", "position": 3,
                     "name": "Chat" if path.endswith("chat") else "Post",
                     "item": url},
                ],
            },
        ],
    }
    # The community pages are English-only: the interface language switcher
    # translates the shared chrome, not the chat and posting UI, so claiming a
    # Japanese or German alternate here would be a lie to search engines.
    alternates = f'<link rel="alternate" hreflang="en" href="{url}">'
    return f"""<!DOCTYPE html>
<html lang="en" data-theme="dark" data-dih="">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
{BOOT}
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="author" content="Digital Infohub">
<meta name="theme-color" content="#07070c">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="{url}">
{alternates}
<link rel="alternate" hreflang="x-default" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Digital Infohub">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/assets/og-cover.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(title)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{SITE}/assets/og-cover.png">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon-16.png">
<link rel="icon" href="/assets/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css?v=20270118">
<link rel="stylesheet" href="/assets/community-pages.css?v=20270118">
<script type="application/ld+json">{json.dumps(graph, ensure_ascii=False, separators=(",", ":"))}</script>
</head>
<body data-page="community" data-dih-community-page="{path.rsplit('/', 1)[-1]}">
{header_html()}
"""


TAIL = """{footer}
{scripts}
</body>
</html>
"""

CHAT_BODY = """
<main class="comm-wrap" id="commMain">
  <header class="comm-hero">
    <span class="comm-eyebrow">Community · live</span>
    <h1>Hub Lounge chat</h1>
    <p class="comm-lead">Five rooms, one shared conversation. Every visitor sees the same messages — pick a room, say hello, share a link. No account, no email, no name you have to keep.</p>
    <div class="comm-actions">
      <a class="comm-btn comm-btn-primary" href="/community/post">Write a post <span aria-hidden="true">→</span></a>
      <a class="comm-btn" href="/software">Free tools</a>
      <a class="comm-btn" href="/techtopics">Tech guides</a>
    </div>
  </header>

  <p class="comm-status" data-chat-status role="status" aria-live="polite"></p>

  <div class="chat-shell">
    <nav class="chat-rail" aria-labelledby="railTitle">
      <h2 id="railTitle" class="comm-label">Rooms</h2>
      <div class="chat-rail-list" data-chat-rail role="tablist" aria-orientation="vertical"></div>
      <p class="chat-rail-note">Messages are public and kept for the room. Report anything that does not belong here.</p>
    </nav>

    <section class="chat-room" aria-labelledby="chatRoomName">
      <div class="chat-room-head">
        <div>
          <h2 id="chatRoomName" data-chat-name>#general</h2>
          <p data-chat-blurb>Anything goes: a quick hello, a question, what you are working on.</p>
        </div>
        <button type="button" class="comm-btn comm-btn-sm" data-chat-refresh>Refresh</button>
      </div>

      <ol class="chat-list" data-chat-list aria-live="polite" aria-relevant="additions"></ol>
      <p class="chat-empty" data-chat-empty hidden>No messages in this room yet. Yours can be the first.</p>

      <form class="chat-form" data-chat-form>
        <label class="visually-hidden" for="chatInput">Your message</label>
        <textarea id="chatInput" data-chat-input maxlength="400" rows="2"
          placeholder="Say something useful, kind or curious. One link per message."></textarea>
        <div class="chat-form-foot">
          <span class="chat-count" data-chat-count>0 / 400</span>
          <button type="submit" class="comm-btn comm-btn-primary" data-chat-send>Send</button>
        </div>
        <p class="comm-error" data-chat-error hidden role="alert"></p>
      </form>
    </section>
  </div>
</main>
"""

POST_BODY = """
<main class="comm-wrap" id="commMain">
  <header class="comm-hero">
    <span class="comm-eyebrow">Community · shared</span>
    <h1>Post a tip, a question or a project</h1>
    <p class="comm-lead">The same feed every visitor sees: short posts about tools, code, hardware, markets and things you made. Five hundred characters is enough. Reply to anyone, report anything — posts and replies are public.</p>
    <div class="comm-actions">
      <a class="comm-btn comm-btn-primary" href="/community/chat">Open the chat <span aria-hidden="true">→</span></a>
      <a class="comm-btn" href="/blog">Read the analysis</a>
      <a class="comm-btn" href="/software">Browse the tools</a>
    </div>
  </header>

  <section class="post-composer" aria-labelledby="composeTitle">
    <h2 id="composeTitle">Share something</h2>
    <form data-post-form novalidate>
      <label class="visually-hidden" for="postBody">Your post</label>
      <textarea id="postBody" data-post-body maxlength="500" rows="4"
        placeholder="A tip that saved you time, a question you cannot answer, a tool you built."></textarea>
      <div class="post-counter-row">
        <span class="chat-count" data-post-count>0 / 500</span>
      </div>

      <fieldset class="post-tags">
        <legend>Topic tags (up to three)</legend>
        <div class="post-tag-list" data-post-tags></div>
      </fieldset>

      <label class="post-field">
        <span>Link (optional, https only)</span>
        <input type="url" data-post-link placeholder="https://" inputmode="url" autocomplete="off">
      </label>

      <label class="post-field">
        <span>Image or short video (optional)</span>
        <input type="file" data-post-media accept="image/jpeg,image/png,image/webp,video/mp4,video/webm">
      </label>
      <div class="media-preview" data-post-preview hidden></div>
      <p class="comm-hint">Photos are re-encoded to WebP on this device, which strips EXIF and GPS before anything is sent. Video: MP4 or WebM, up to 30 seconds and 18 MB.</p>

      <p class="comm-error" data-post-error hidden role="alert"></p>

      <div class="post-composer-foot">
        <span class="comm-hint" data-post-who></span>
        <button type="submit" class="comm-btn comm-btn-primary" data-post-send>Publish</button>
      </div>
    </form>
  </section>

  <section class="post-feed" aria-labelledby="feedTitle">
    <div class="post-feed-head">
      <h2 id="feedTitle">The feed</h2>
      <div class="post-sorts" role="group" aria-label="Sort posts">
        <button type="button" data-sort="recent" aria-pressed="true">Recent</button>
        <button type="button" data-sort="top" aria-pressed="false">Top</button>
        <button type="button" class="comm-btn comm-btn-sm" data-post-refresh>Refresh</button>
      </div>
    </div>
    <p class="comm-status" data-feed-status role="status" aria-live="polite"></p>
    <div class="post-list" data-post-list></div>
  </section>
</main>
"""

REACT_SCRIPT = '<script src="/assets/dih-reactions.js?v=20270118" defer></script>\n'
SCRIPTS = """<script src="/assets/community-config.js" defer></script>
{react}<script src="/assets/community-pages.js?v=20270118" defer></script>
{site}"""


PAGES = [
    {
        "file": "chat.html",
        "path": "/community/chat",
        "title": "Hub Lounge chat — five community rooms | Digital Infohub",
        "desc": "Join the Digital Infohub community chat: General, AI & Tech, Tools & Workflows, Markets and Games & 3D/VR. Shared with every visitor, no account or email needed.",
        "schema": "CollectionPage",
        "body": CHAT_BODY,
        "extra": {"about": "A live, account-free community chat about technology, tools and markets."},
    },
    {
        "file": "post.html",
        "path": "/community/post",
        "title": "Community posts — share a tip, a question or a project | Digital Infohub",
        "desc": "Post a short tip, question or project to the Digital Infohub community feed. Replies, topic tags, images and video, no account and no tracking.",
        "schema": "CollectionPage",
        "body": POST_BODY,
        "extra": {"about": "A shared, account-free community feed of tips, questions and projects."},
    },
]


def build() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for page in PAGES:
        html = (
            head(page["title"], page["desc"], page["path"], page["schema"], page["extra"])
            + page["body"]
            + TAIL.format(footer=footer_html(), scripts=SCRIPTS.format(
                react=REACT_SCRIPT if page["file"] == "post.html" else "",
                site=script_tag(),
            ))
        )
        target = OUT / page["file"]
        target.write_text(html, encoding="utf-8")
        print(f"built community/{page['file']} ({len(html)} bytes)")


if __name__ == "__main__":
    build()
