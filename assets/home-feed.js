/* Digital Infohub — the homepage visual feed.
   One story per row, image first. Data is in assets/home-feed-data.js and the
   ja/zh/de/ko copy in assets/home-feed-i18n.js, both generated at build time. */
(function () {
  'use strict';
  var host = document.getElementById('homeVisualFeed');
  if (!host) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function lang() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'en') return 'en';
      if (q && window.DIH_HOME_FEED_I18N && window.DIH_HOME_FEED_I18N[q]) return q;
      if (window.DIH_LANG && typeof window.DIH_LANG.lang === 'function') {
        var live = window.DIH_LANG.lang();
        if (live === 'en' || (window.DIH_HOME_FEED_I18N && window.DIH_HOME_FEED_I18N[live])) return live;
      }
      var stored = localStorage.getItem('dih_lang');
      if (stored && window.DIH_HOME_FEED_I18N && window.DIH_HOME_FEED_I18N[stored]) return stored;
    } catch (e) {}
    return 'en';
  }

  var UI = {
    eyebrow: 'The feed',
    title: 'Stories worth a slow scroll, <em>one at a time</em>',
    lead: 'A visual reading list from the blog: money, culture, creativity and the everyday digital life — no infinite algorithm, just the latest twelve.',
    all: 'All stories',
    read: 'Read the story',
    loading: 'Loading the latest stories…',
    failed: 'The feed is taking a break.',
    browse: 'Browse every story in the blog'
  };
  var section = document.getElementById('homeVisualFeedSection');
  var eyebrow = section ? section.querySelector('.dih-eyebrow') : null;
  var title = document.getElementById('homeVfTitle');
  var lead = section ? section.querySelector('.dih-section-head p') : null;
  var allLink = section ? section.querySelector('.home-comm-actions a') : null;

  function render() {
    var data = window.DIH_HOME_FEED;
    if (!data || !data.posts || !data.posts.length) {
      host.innerHTML = '<p class="home-vf-empty">' + (window.DIH_HOME_FEED ? UI.failed : UI.loading) +
        ' <a href="/blog">' + UI.browse + ' →</a></p>';
      return;
    }
    var code = lang();
    var locale = window.DIH_HOME_FEED_I18N && window.DIH_HOME_FEED_I18N[code];
    var copy = locale && locale.ui ? locale.ui : UI;
    if (eyebrow) eyebrow.textContent = copy.eyebrow || UI.eyebrow;
    if (title) title.innerHTML = copy.title || UI.title;
    if (lead) lead.textContent = copy.lead || UI.lead;
    if (allLink) allLink.innerHTML = (copy.all || UI.all) + ' <span aria-hidden="true">→</span>';
    host.innerHTML = data.posts.map(function (post, index) {
      var local = locale && locale.posts && locale.posts[index] ? locale.posts[index] : {};
      var external = /^https?:/i.test(post.link);
      var attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
      return '<article class="home-vf-card">' +
        '<a class="home-vf-link" href="' + esc(post.link) + '"' + attrs + '>' +
          '<figure class="home-vf-media"><img src="' + esc(post.image) + '" alt="" loading="lazy" decoding="async"></figure>' +
          '<div class="home-vf-copy">' +
            '<span class="home-vf-meta"><span class="home-vf-tag">' + esc(local.tag || post.tag) + '</span><time>' + esc(local.date || post.date) + '</time></span>' +
            '<h3>' + esc(local.title || post.title) + '</h3>' +
            '<p>' + esc(local.excerpt || post.excerpt) + '</p>' +
            '<span class="home-vf-more">' + esc(copy.read || UI.read) + ' <span aria-hidden="true">→</span></span>' +
          '</div>' +
        '</a>' +
      '</article>';
    }).join('');
  }

  render();
  document.addEventListener('dih:langchange', render);
})();