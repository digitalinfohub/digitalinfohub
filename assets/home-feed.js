/* Digital Infohub — the homepage visual feed.
   One story per row, image first, rendered from assets/home-feed.json so the
   homepage stays visual without loading the whole blog bundle. */
(function () {
  'use strict';
  var host = document.getElementById('homeVisualFeed');
  if (!host) return;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(data) {
      var posts = (data && data.posts) || [];
      if (!posts.length) throw new Error('empty');
      host.innerHTML = posts.map(function (post) {
        var external = /^https?:/i.test(post.link);
        var attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
        return '<article class="home-vf-card">' +
          '<a class="home-vf-link" href="' + esc(post.link) + '"' + attrs + '>' +
            '<figure class="home-vf-media"><img src="' + esc(post.image) + '" alt="" loading="lazy" decoding="async"></figure>' +
            '<div class="home-vf-copy">' +
              '<span class="home-vf-meta"><span class="home-vf-tag">' + esc(post.tag) + '</span><time>' + esc(post.date) + '</time></span>' +
              '<h3>' + esc(post.title) + '</h3>' +
              '<p>' + esc(post.excerpt) + '</p>' +
              '<span class="home-vf-more">Read the story <span aria-hidden="true">→</span></span>' +
            '</div>' +
          '</a>' +
        '</article>';
      }).join('');
  }

  if (window.DIH_HOME_FEED) { render(window.DIH_HOME_FEED); return; }
  function load(attempt) {
    fetch('/assets/home-feed.json', { credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      if (attempt < 1) { setTimeout(function () { load(attempt + 1); }, 700); return; }
      host.innerHTML = '<p class="home-vf-empty">The feed is taking a break. <a href="/blog">Browse every story in the blog →</a></p>';
    });
  }
  load(0);
})();
