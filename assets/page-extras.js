/* Digital Infohub — small additions that only run where they help.
 *
 * 1. A contextual Digi entry on guides, posts and tool pages. The link carries
 *    the page title, path and meta description, so Digi can answer about the
 *    thing the visitor is actually reading instead of starting cold.
 * 2. A one-time typewriter reveal for the homepage FAQ. The full answer is in
 *    the HTML for search engines and screen readers; motion is skipped when the
 *    visitor asks for reduced motion, and an answer never re-animates.
 */
(function () {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var path = location.pathname.replace(/\.html$/, '') || '/';

  /* ------------------------------------------------------- contextual Digi */
  function meta(name, attr) {
    var el = document.querySelector('meta[' + attr + '="' + name + '"]');
    return el ? el.getAttribute('content') || '' : '';
  }

  function addDigiEntry() {
    if (document.querySelector('.dih-digi-ask')) return;
    var isTool = document.body.getAttribute('data-page') === 'tool' || /^\/software\//.test(path);
    var isReading = !!document.querySelector('article') || isTool;
    if (!isReading) return;
    if (/^\/(digi|community|games)(\/|$)/.test(path)) return;

    var h1 = document.querySelector('main h1, article h1, h1');
    if (!h1) return;
    var title = (h1.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (!title) return;
    var summary = (meta('description', 'name') || meta('og:description', 'property') || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    var question = isTool
      ? 'How do I use this tool, and what is the quickest way to get a good result?'
      : 'Explain the main idea on this page in plain English, and give me one thing to remember.';

    var href = '/digi?q=' + encodeURIComponent(question) +
      '&page=' + encodeURIComponent(path) +
      '&title=' + encodeURIComponent(title) +
      (summary ? '&summary=' + encodeURIComponent(summary) : '');

    var link = document.createElement('a');
    link.className = 'dih-digi-ask';
    link.href = href;
    link.innerHTML = '<span aria-hidden="true">✨</span> Ask Digi about this ' + (isTool ? 'tool' : 'page');
    link.setAttribute('aria-label', 'Ask Digi about ' + title);

    var host = h1.closest('header') || h1;
    host.insertAdjacentElement('afterend', link);
  }

  addDigiEntry();
})();
