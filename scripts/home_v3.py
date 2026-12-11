#!/usr/bin/env python3
"""Homepage v3: search-first hero, one discovery stream, compact community
preview and a QR module that points at the site root.

    python3 scripts/home_v3.py
"""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"


def cut(html: str, start: str, end: str) -> tuple[str, str]:
    """Return (html without the start..end span, the removed span)."""
    a = html.find(start)
    if a == -1:
        raise SystemExit(f"start marker missing: {start[:60]}")
    b = html.find(end, a)
    if b == -1:
        raise SystemExit(f"end marker missing after {start[:60]}: {end[:60]}")
    return html[:a] + html[b:], html[a:b]


def main() -> None:
    html = INDEX.read_text(encoding="utf-8")

    # 1. The flashing FREE pill is gone.
    html = re.sub(r'\s*<span class="dih-pill">.*?</span>\s*</span>\s*', "\n      ", html, count=1, flags=re.S)

    # 2. One-sentence positioning line under a smaller brand headline.
    html = html.replace(
        '<p class="hero-sub" id="heroSubText">Explore free browser tools, useful software, straightforward technology guides, interactive games and the latest developments in technology. Everything in one place.</p>',
        '<p class="hero-sub" id="heroSubText">Search 68 free browser tools, 35 plain-language tech guides, live markets and Digi AI — one focused hub, zero paywalls.</p>',
        1,
    )

    # 3. Drop the second heading, kicker and typewriter above the search bar.
    html, _ = cut(html, '        <p class="hero-search-kicker">Start here</p>',
                  '        <span class="dih-sr-only">')

    # 4. Add the Search / Ask Digi segmented toggle, trending row and the
    #    hand-off between the two modes.
    anchor = '<div class="hub-ai" id="homeGuide" aria-label="Search Digital Infohub"></div>'
    toggle = anchor + """

        <div class="hero-mode" role="group" aria-label="Search mode">
          <button type="button" data-hero-mode="search" aria-pressed="true">🔎 Search the hub</button>
          <button type="button" data-hero-mode="ask" aria-pressed="false">✨ Ask Digi AI</button>
        </div>
        <p class="hero-mode-note" id="heroModeNote">Instant results from every tool, guide, game and article.</p>

        <div class="hero-trending" aria-label="Trending now">
          <b>Trending</b>
          <a href="/techtopics/artificialintelligence">AI agents</a>
          <a href="/software/pdf-toolbox">PDF toolbox</a>
          <a href="/news">Tech headlines</a>
          <a href="/coincompass">Bitcoin</a>
        </div>"""
    if anchor not in html:
        raise SystemExit("search mount missing")
    html = html.replace(anchor, toggle, 1)

    # 5. Keep the two community cards, move them below the discovery stream.
    html, community = cut(html, '      <div class="hero-comm" id="heroCommunity"',
                          '      <div class="hero-paths">')
    community = community.replace('class="hero-comm" id="heroCommunity"',
                                 'class="hero-comm" id="homeCommunityCards"', 1)

    # 6. The three path cards, the algorithm pill and the hero stats go.
    html, _paths = cut(html, '      <div class="hero-paths">',
                       '      <!-- Posting and chat sit right under the search')
    html, _algo = cut(html, '      <!-- The algorithm is a top-level control',
                      '      <div class="hero-stats">')
    html, _stats = cut(html, '      <div class="hero-stats">', '    </section>')

    # 7. One discovery stream: rename the feed, remove the seven-room grid.
    html = html.replace(
        '<span class="dih-eyebrow" data-hub-i18n="feedKicker">Your hub</span>\n            <h2 id="feedTitle" tabindex="-1">Built around you, <em>on your own terms</em></h2>\n            <p class="feed-sub" id="feedSub">Pick a few shelves and interests and this page becomes your own discovery feed. Everything is scored in your browser and saved on this device — no account, no tracking.</p>',
        '<span class="dih-eyebrow" data-hub-i18n="feedKicker">Discovery stream</span>\n            <h2 id="feedTitle" tabindex="-1">One hub. <em>Every kind of answer.</em></h2>\n            <p class="feed-sub" id="feedSub">Tools, guides, games, markets and community in a single stream. Pick a tab, or open Algorithm settings to tune what leads.</p>',
        1,
    )
    html, _explore = cut(html, '    <section id="homeExplore"', '    <div class="hub-ad"')

    # 8. Community preview, two compact cards with both actions.
    preview = """
    <section id="homeCommunity" class="home-community-preview" aria-labelledby="communityPreviewTitle">
      <div class="dih-section-head">
        <div>
          <span class="dih-eyebrow">Community</span>
          <h2 id="communityPreviewTitle">What the hub is <em>talking about</em></h2>
          <p>Share a tip, ask a question, or drop into the lounge. No account needed.</p>
        </div>
        <div class="home-comm-actions">
          <a class="dih-btn dih-btn-primary" href="/community/post">✍️ Share a post</a>
          <a class="dih-btn dih-btn-ghost" href="/community/chat">💬 Join live chat</a>
        </div>
      </div>
""" + community.rstrip() + """
    </section>
"""
    feed_end = html.find('    <section id="homeFeed"')
    if feed_end == -1:
        raise SystemExit("feed section missing")
    section_end = html.find('    </section>', feed_end) + len('    </section>')
    html = html[:section_end] + "\n" + preview + html[section_end:]

    # 9. The live social stream keeps its own name, so the page has one
    #    "talking about" band rather than two.
    html = html.replace(
        '<h2 id="socialTitle">What the hub is <em>talking about</em></h2>',
        '<h2 id="socialTitle">The live stream, <em>as it happens</em></h2>',
        1,
    )

    # 10. QR module in the newsletter band, encoded at build time by the local
    #     QR library from the exact root URL.
    old_band_start = html.find('    <section class="newsletter-band"')
    old_band_end = html.find('</section>', old_band_start) + len('</section>')
    if old_band_start == -1:
        raise SystemExit("newsletter band missing")
    band = """    <section class="newsletter-band" id="homeApp" aria-labelledby="newsletterTitle">
      <div>
        <span class="dih-eyebrow">Stay close</span>
        <h2 id="newsletterTitle">One email a week. The hub in your pocket.</h2>
        <p>1 weekly digest · top AI and tech shifts · zero spam. Save the hub to your home screen for offline guides and tools, free either way.</p>
        <div class="newsletter-form">
          <button class="dih-btn dih-btn-ghost" id="pwaInstall" type="button">Install the app</button>
          <a class="dih-btn dih-btn-primary" href="/subscribe">Subscribe free →</a>
        </div>
      </div>
      <div class="newsletter-qr" aria-label="QR code for digitalinfohub.net">
        <div id="hubQr" data-qr-url="https://digitalinfohub.net/" role="img" aria-label="QR code that opens https://digitalinfohub.net/"></div>
        <div>
          <strong>Scan to open the hub</strong>
          <small>Points at https://digitalinfohub.net/ — then use “Add to Home Screen”.</small>
        </div>
      </div>
    </section>"""
    html = html[:old_band_start] + band + html[old_band_end:]

    # 11. GEO metadata: the niche is stated in the title and description.
    html = html.replace(
        '<title>Digital Infohub — free browser tools and plain guides</title>',
        '<title>Digital Infohub: AI-assisted tech search, 68 free tools and 35 plain guides</title>',
        1,
    )
    html = html.replace(
        '<meta name="description" content="71 free browser tools, 35 plain-language tech guides, world and tech news kept separate, 13 games, 4 WebXR spaces, live markets and a community — all in your browser. No account, no paywall.">',
        '<meta name="description" content="Digital Infohub: focused AI-assisted tech search, 68 free browser tools, 35 plain-language tech guides, indie browser and WebXR games, and curated tech and market intelligence — zero paywalls, zero clutter.">',
        1,
    )
    for old in (
        '<meta property="og:title" content="Digital Infohub — free browser tools and plain guides">',
        '<meta name="twitter:title" content="Digital Infohub — free browser tools and plain guides">',
    ):
        html = html.replace(old, old.replace('Digital Infohub — free browser tools and plain guides',
                                             'Digital Infohub: 68 free tools, 35 plain guides, one search box'), 1)
    html = html.replace(
        '<meta property="og:description" content="71 free browser tools, 35 plain-language guides, 13 games, 4 WebXR spaces, live markets and a public community — all in the tab you already have. No downloads, no account, no paywall.">',
        '<meta property="og:description" content="Focused AI-assisted tech search with 68 free browser tools, 35 plain guides, browser and WebXR games, live markets and Digi AI. No account, no paywall.">',
        1,
    )
    html = html.replace(
        '<meta name="twitter:description" content="71 free browser tools, 35 plain-language guides, 13 games, 4 WebXR spaces, live markets and a public community. No account, no paywall.">',
        '<meta name="twitter:description" content="Focused AI-assisted tech search: 68 free browser tools, 35 plain guides, games, WebXR spaces and live markets. No account, no paywall.">',
        1,
    )

    # 12. Load the local QR library and render the code at the root URL.
    if "/assets/qrcode.min.js" not in html:
        html = html.replace(
            '<script src="/assets/hub-lang.js',
            '<script src="/assets/qrcode.min.js" defer></script>\n<script src="/assets/hub-lang.js',
            1,
        )
    qr_js = """
<script>
(function () {
  'use strict';
  function draw() {
    var host = document.getElementById('hubQr');
    if (!host) return;
    if (typeof window.QRCode === 'undefined') { setTimeout(draw, 220); return; }
    host.innerHTML = '';
    new window.QRCode(host, {
      text: host.getAttribute('data-qr-url') || 'https://digitalinfohub.net/',
      width: 192,
      height: 192,
      colorDark: '#07070c',
      colorLight: '#ffffff',
      correctLevel: window.QRCode.CorrectLevel.M
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw);
  else draw();
})();
</script>
<script>
(function () {
  'use strict';
  var mode = 'search';
  var buttons = document.querySelectorAll('[data-hero-mode]');
  var note = document.getElementById('heroModeNote');
  function paint(next) {
    mode = next;
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-hero-mode') === mode ? 'true' : 'false');
    });
    if (note) {
      note.textContent = mode === 'ask'
        ? 'Digi answers in plain English, with links back to the right page.'
        : 'Instant results from every tool, guide, game and article.';
    }
    var input = document.querySelector('.hub-ai-input');
    if (input) {
      input.placeholder = mode === 'ask'
        ? 'Ask Digi anything…'
        : (input.getAttribute('data-search-ph') || 'Search the hub — guides, tools, pages');
      if (mode === 'ask') input.focus({ preventScroll: true });
    }
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { paint(b.getAttribute('data-hero-mode')); });
  });
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('.hub-ai-form');
    if (!form || mode !== 'ask') return;
    var input = form.querySelector('.hub-ai-input');
    var q = input ? input.value.trim() : '';
    e.preventDefault();
    e.stopPropagation();
    location.href = q ? '/digi?q=' + encodeURIComponent(q.slice(0, 300)) : '/digi';
  }, true);
})();
</script>
"""
    if "hubQr" in html and "data-hero-mode" in html and "window.QRCode" not in html:
        html = html.replace("</body>", qr_js + "\n</body>", 1)

    INDEX.write_text(html, encoding="utf-8")
    print("index.html updated")


if __name__ == "__main__":
    main()
