/* Digital Infohub — compact site navigation for full-screen pages.
   Injects the same links as the site header/drawer so Digi, the standalone
   arcade games and the WebXR pages never strand a visitor without site nav. */
(function () {
  'use strict';
  if (window.__dihImnav) return;
  window.__dihImnav = true;

  var body = document.body;
  if (!body) return;

  var NAV = [
    ['/', 'Home'], ['/blog', 'Blog'], ['/techtopics', 'Tech Topics'],
    ['/software', 'Software'], ['/games', 'Games'], ['/vr', 'VR'],
    ['/coincompass', 'Markets'], ['/app', 'More']
  ];
  var DRAWER = [
    ['/', 'Home'], ['/digi', 'Digi'], ['/blog', 'Blog'], ['/techtopics', 'Tech Topics'],
    ['/software', 'Software'], ['/techproducts', 'Tech Products'], ['/games', 'Games'],
    ['/vr', 'VR'], ['/coincompass', 'Markets'], ['/app', 'More']
  ];
  var SUB = [
    ['/news', '📰 Tech News'], ['/quiz', '🎯 Tech Quiz'], ['/software#tools', '⚡ Tools'],
    ['/vr', '🥽 VR hub'], ['/vrgames', '🎯 VR games'], ['/vrexperiences', '🖼️ VR experiences'],
    ['/services', '🧰 Services'], ['/terminal', '⌨️ Terminal mode'],
    ['/terminal#interest', '📊 Most opened pages'], ['/contact', '✉️ Contact']
  ];

  function links(items, cls) {
    return items.map(function (it) {
      return '<a href="' + it[0] + '">' + it[1] + '</a>';
    }).join('');
  }

  var bar = !body.hasAttribute('data-imnav-inline');

  if (bar) {
    var header = document.createElement('div');
    header.className = 'dih-imnav';
    header.setAttribute('role', 'banner');
    header.innerHTML =
      '<div class="dih-imnav-inner">' +
        '<a class="dih-imnav-brand" href="/" aria-label="Digital Infohub home">' +
          '<img src="/assets/logo.png" alt="" width="26" height="26">' +
          '<span class="dih-imnav-brand-text">Digital <b>Infohub</b></span>' +
        '</a>' +
        '<nav class="dih-imnav-links" aria-label="Primary navigation">' + links(NAV) + '</nav>' +
        '<div class="dih-imnav-actions">' +
          '<a class="dih-imnav-cta" href="/subscribe">Subscribe</a>' +
          '<button class="dih-imnav-burger" type="button" aria-label="Open site menu" aria-expanded="false" aria-controls="dihImPanel">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</div>';
    body.insertBefore(header, body.firstChild);
  }

  var panel = document.createElement('div');
  panel.className = 'dih-imnav-panel';
  panel.id = 'dihImPanel';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Site menu');
  panel.innerHTML =
    '<div class="dih-imnav-sheet" role="dialog" aria-modal="true" aria-label="Site menu">' +
      '<div class="dih-imnav-grid">' + links(DRAWER) + '</div>' +
      '<div class="dih-imnav-sub">' + links(SUB) + '</div>' +
      '<a class="dih-imnav-cta" href="/subscribe">✉️ Subscribe — weekly tech intel</a>' +
    '</div>';
  body.appendChild(panel);

  function setOpen(open) {
    panel.hidden = !open;
    document.querySelectorAll('[data-imnav-open], .dih-imnav-burger').forEach(function (t) {
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    if (open) {
      var first = panel.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    }
  }

  /* Delegated: some pages (Digi) already carry their own menu button in static
     markup that is parsed after this script runs. */
  document.addEventListener('click', function (e) {
    var trigger = e.target.closest && e.target.closest('[data-imnav-open], .dih-imnav-burger');
    if (trigger) setOpen(panel.hidden);
  });

  panel.addEventListener('click', function (e) {
    if (e.target === panel || e.target.closest('[data-imnav-close]')) setOpen(false);
    else if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !panel.hidden) setOpen(false);
  });

  /* Highlight the current section, matching the site header. */
  var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
  if (path === '/index') path = '/';
  if (/^\/post(\/|$)/.test(path)) path = '/blog';
  else if (/^\/vr(games|experiences)?(\/|$)/.test(path)) path = '/vr';
  else if (/^\/tool-/.test(path) || path === '/expense-tracker' || path === '/extension') path = '/software';

  [header, panel].forEach(function (scope) {
    if (!scope) return;
    scope.querySelectorAll('a[href]').forEach(function (a) {
      var href = (a.getAttribute('href') || '').split('#')[0].replace(/\/+$/, '').replace(/\.html$/, '');
      if (!href || href.charAt(0) !== '/') return;
      var hit = href === '/' ? path === '/' : (path === href || path.indexOf(href + '/') === 0);
      if (hit) {
        a.classList.add('is-active');
        a.setAttribute('aria-current', 'page');
      }
    });
  });

  window.dihImnav = { open: function () { setOpen(true); }, close: function () { setOpen(false); } };
})();
