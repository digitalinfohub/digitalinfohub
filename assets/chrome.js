/* Digital Infohub — chrome v3 controller.
 *
 * Owns the pieces the shared header cannot express in static HTML:
 *   1. The four-column mega menu (open, close, keyboard, outside click).
 *   2. A single "continue where you left off" bar from the local recent list.
 *   3. The compact inner-page header action ("Ask Digi" + page count).
 *   4. A labelled Partner Spotlight slot in the two big listing grids.
 *   5. The unified Digi launcher: one control, lifted near the page end.
 * Every storage call is wrapped, so private mode never throws.
 */
(function () {
  'use strict';
  if (window.__dihChromeV3) return;
  window.__dihChromeV3 = true;

  var path = (location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/');
  if (path.length > 1) path = path.replace(/\/+$/, '') || '/';

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  /* ------------------------------------------------------------- mega menu */
  function initMega() {
    var toggle = document.querySelector('[data-dih-mega-toggle]');
    var mega = document.getElementById('dihMega');
    if (!toggle || !mega) return;

    function focusables() {
      return Array.prototype.slice.call(mega.querySelectorAll('a[href], button:not([disabled])'))
        .filter(function (el) { return el.getClientRects().length > 0; });
    }

    function setOpen(open) {
      mega.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('dih-mega-open', open);
      if (open) {
        var first = focusables()[0];
        if (first) setTimeout(function () { first.focus(); }, 30);
      } else if (mega.contains(document.activeElement)) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      setOpen(mega.hidden);
    });
    mega.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (mega.hidden) return;
      if (e.target.closest('#dihMega') || e.target.closest('[data-dih-mega-toggle]')) return;
      setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (mega.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth <= 920 && !mega.hidden) setOpen(false);
    });
  }

  /* --------------------------------------------------- search trigger relay */
  function initSearchRelay() {
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-dih-search-open]');
      if (!trigger) return;
      var btn = document.querySelector('.dih-search-btn');
      if (btn && btn !== trigger) {
        e.preventDefault();
        btn.click();
        var drawer = document.getElementById('dihDrawer');
        if (drawer && drawer.classList.contains('open')) {
          var burger = document.getElementById('dihBurger');
          if (burger) burger.click();
        }
      }
    });
  }

  /* --------------------------------------------- continue where you left off */
  function recentItem() {
    var list;
    try { list = JSON.parse(read('dih_recent') || '[]'); } catch (e) { return null; }
    if (!Array.isArray(list)) return null;
    for (var i = 0; i < list.length; i++) {
      var row = list[i];
      if (!row || !row.url || !row.title) continue;
      if (row.url === path) continue;
      if (/404|not found/i.test(row.title) || /\/404\/?$/.test(row.url)) continue;
      return row;
    }
    return null;
  }

  function initContinue() {
    if (document.querySelector('.dih-continue')) return;
    var row = recentItem();
    if (!row) return;
    var bar = document.createElement('div');
    bar.className = 'dih-continue';
    bar.innerHTML = '<span>Continue</span>' +
      '<a href="' + row.url.replace(/"/g, '%22') + '">' + String(row.title).replace(/[<>&]/g, '') + '</a>' +
      '<button type="button" aria-label="Hide this bar">✕</button>';
    bar.querySelector('button').addEventListener('click', function () { bar.remove(); });

    if (document.body.getAttribute('data-page') === 'home') {
      var heroBlock = document.querySelector('.hero-search-block');
      if (heroBlock) { heroBlock.appendChild(bar); return; }
    }
    var header = document.querySelector('.dih-header');
    if (header && header.parentNode) header.insertAdjacentElement('afterend', bar);
  }

  /* --------------------------------------------------------- page header */
  var HEAD_PAGES = {
    '/software': ['Software & tools', '60+ free browser tools that run in your tab.'],
    '/techtopics': ['Tech Topics', '35+ plain-language guides to the technology shaping business.'],
    '/blog': ['Blog & stories', 'Practical reads on tech, money, creativity, gaming and everyday life.'],
    '/techproducts': ['Tech products', 'Buying guides that respect your money.'],
    '/games': ['Pixel Palace', '13 free arcade games in the browser.'],
    '/vr': ['VR & WebXR hub', '5 immersive spaces for headset, desktop or phone.'],
    '/news': ['Live news desk', 'World and tech headlines in their own lanes.'],
    '/coincompass': ['CoinCompass markets', 'Live prices, charts and plain context.'],
    '/quiz': ['Tech quizzes', 'Test what you just read, then go back to the guide.'],
    '/community/post': ['Community feed', 'Post, react and reply without an account.'],
    '/community/chat': ['Hub Lounge', 'Five rooms and real people, live.'],
    '/services': ['Digital services', 'Fixed prices, clear deliverables.'],
    '/advertise': ['Advertise', 'Reach a tech audience that reads carefully.'],
    '/app': ['Install the hub', 'Home-screen app and Chrome extension.'],
    '/terminal': ['Terminal mode', 'Browse the whole hub like a shell.']
  };

  function metaDescription() {
    var el = document.querySelector('meta[name="description"]');
    return el ? (el.getAttribute('content') || '').trim() : '';
  }

  function initPageHead() {
    var conf = HEAD_PAGES[path];
    if (!conf) return;
    if (document.querySelector('[data-dih-skip-pagehead]')) return;
    var h1 = document.querySelector('main h1, h1');
    if (!h1) return;
    var host = h1.closest('.dih-page-head');
    if (!host) {
      /* Walk up at most three levels, so the compact head wraps the page's own
         title block rather than a whole hero plus unrelated content. */
      host = h1.parentElement;
      for (var i = 0; i < 2 && host && host.parentElement && host.parentElement.tagName !== 'MAIN' && host.parentElement !== document.body; i++) {
        if (host.querySelector('form, input[type="search"], #appsGrid, .apps-grid')) break;
        host = host.parentElement;
      }
      if (!host || host === document.body) host = h1.parentElement;
      host.classList.add('dih-page-head');
    }
    if (!host.querySelector('.dih-page-head-eyebrow')) {
      var eyebrow = document.createElement('p');
      eyebrow.className = 'dih-page-head-eyebrow';
      eyebrow.textContent = conf[0];
      host.insertBefore(eyebrow, h1);
    }
    var desc = host.querySelector('.dih-page-head-desc') || host.querySelector('p');
    if (desc && !desc.classList.contains('dih-page-head-desc')) {
      desc.classList.add('dih-page-head-desc');
      if (((desc.textContent || '').trim().split(/\s+/).length) > 42) desc.textContent = conf[1];
    }
    if (!host.querySelector('.dih-page-head-row')) {
      var row = document.createElement('div');
      row.className = 'dih-page-head-row';
      var count = document.querySelectorAll('main a[href]').length;
      row.innerHTML = '<a class="dih-page-head-ask" href="/digi?q=' +
        encodeURIComponent('What should I look at on the ' + conf[0] + ' page?') +
        '&page=' + encodeURIComponent(path) + '">✨ Ask Digi</a>' +
        '<span class="dih-page-head-stat">' + count + ' destinations on this page</span>';
      host.appendChild(row);
    }
  }

  /* ----------------------------------------------------- partner spotlight */
  function partnerSlot() {
    var slot = document.createElement('aside');
    slot.className = 'dih-partner-slot';
    slot.setAttribute('aria-label', 'Partner spotlight');
    slot.innerHTML = '<span>Partner spotlight</span>' +
      '<div><strong>List your business here</strong>' +
      '<p>Homepage listing or banner from £100 a year, seen by readers who build and buy.</p></div>' +
      '<a class="dih-partner-cta" href="/advertise">Book a placement →</a>';
    return slot;
  }

  function initPartnerSlots() {
    if (document.querySelector('.dih-partner-slot')) return;
    if (path === '/software') {
      var tries = 0;
      (function place() {
        if (document.querySelector('.dih-partner-slot')) return;
        var grid = document.getElementById('tools') || document.getElementById('appsGrid');
        if (grid && grid.parentNode) {
          grid.parentNode.insertBefore(partnerSlot(), grid.nextSibling);
          return;
        }
        if (++tries < 20) setTimeout(place, 400);
      })();
      return;
    }
    if (path === '/') {
      var feedInner = document.querySelector('.feed-inner .feed-foot');
      if (feedInner && feedInner.parentNode) feedInner.parentNode.insertBefore(partnerSlot(), feedInner);
    }
  }

  /* ------------------------------------------------------ launcher behaviour */
  function initLauncher() {
    var tries = 0;
    (function attach() {
      var corner = document.querySelector('.digi-corner');
      if (!corner) { if (++tries < 40) setTimeout(attach, 500); return; }
      bindLauncher(corner);
    })();
  }

  function bindLauncher(corner) {
    if (corner.getAttribute('data-dih-lift') === '1') return;
    corner.setAttribute('data-dih-lift', '1');
    if (!read('dih_digi_seen')) {
      setTimeout(function () { corner.classList.add('is-seen'); write('dih_digi_seen', '1'); }, 6000);
    } else {
      corner.classList.add('is-seen');
    }
    var lifted = false;
    function check() {
      var doc = document.documentElement;
      var atEnd = (window.innerHeight + window.scrollY) >= (doc.scrollHeight - 260);
      if (atEnd !== lifted) {
        lifted = atEnd;
        corner.classList.toggle('is-lifted', atEnd);
      }
    }
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
  }

  function boot() {
    initMega();
    initSearchRelay();
    initContinue();
    initPageHead();
    initPartnerSlots();
    initLauncher();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* Keep Exploring: one card for a tool, a guide and a quiz/game at the end of
   every article, guide and tool page, plus copy/share/tip actions. This is
   added here, not in each page, so a new page inherits it automatically. */
(function () {
  'use strict';
  if (window.__dihKeepExploring) return;
  window.__dihKeepExploring = true;

  var path = (location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '') || '/');
  var isArticle = /^\/post\//.test(path);
  var isTool = /^\/software\//.test(path);
  var TOPICS = ['artificialintelligence', 'machinelearning', 'blockchain', 'cloudcomputing',
    'cybersecurity', 'internetofthings', 'quantumcomputing', 'bigdata', 'virtualreality',
    '5gnetworks', 'apis', 'devops', 'opensource', 'robotics', 'edgecomputing', 'web3',
    'semiconductors', '3dprinting', 'biotechnology', 'greentechnology', 'digitaltwins',
    'zerotrustsecurity', 'serverlesscomputing', 'neuromorphiccomputing', 'augmentedreality',
    'drones', 'nanotechnology', 'spacetechnology', 'wearabletechnology', 'smartcities',
    'spatialcomputing', 'autonomousvehicles', 'digitalidentity', 'humanoidrobots', 'datacenters',
    'ssltls', 'passkeys', 'wifi7', 'webgpu'];
  var isGuide = TOPICS.indexOf(path.replace(/^\//, '')) > -1;
  if (!isArticle && !isTool && !isGuide) return;

  var h1 = document.querySelector('main h1, article h1, h1');
  var hay = ((h1 && h1.textContent) || '') + ' ' + path + ' ' + ((document.querySelector('meta[name="description"]') || {}).content || '');
  hay = hay.toLowerCase();

  var PICKS = [
    { test: /(ai|agent|machine learning|model|llm)/, tool: ['/software/infohubgpt', 'AI assistant'],
      guide: ['/artificialintelligence', 'AI, explained'] },
    { test: /(passkey|webauthn|passwordless|sign.?in)/, tool: ['/software/password', 'Password generator'],
      guide: ['/passkeys', 'Passkeys guide'] },
    { test: /(contrast|wcag|palette|accessib)/, tool: ['/software/contrast-checker', 'Contrast checker'],
      guide: ['/techtopics', 'Browse the guides'] },
    { test: /(wi-?fi|router|mesh|802\.11|mlo)/, tool: ['/software/password', 'Password generator'],
      guide: ['/wifi7', 'Wi-Fi 7 guide'] },
    { test: /(webgpu|wgsl|shader|gpu|graphics)/, tool: ['/software/graphic-design', 'Graphic designer'],
      guide: ['/webgpu', 'WebGPU guide'] },
    { test: /(secur|password|privacy|phish)/, tool: ['/software/password', 'Password generator'],
      guide: ['/cybersecurity', 'Cybersecurity guide'] },
    { test: /(pdf|document|invoice|contract)/, tool: ['/software/pdf-toolbox', 'PDF toolbox'],
      guide: ['/cloudcomputing', 'Cloud, explained'] },
    { test: /(photo|image|design|colour|color|graphic)/, tool: ['/software/layershop', 'LayerShop editor'],
      guide: ['/techtopics', 'Browse the guides'] },
    { test: /(market|stock|crypto|bitcoin|invest|price)/, tool: ['/software/marketlens', 'MarketLens'],
      guide: ['/coincompass', 'Live market context'] },
    { test: /(chip|semiconductor|nvidia|hardware)/, tool: ['/techproducts', 'Buying guides'],
      guide: ['/semiconductors', 'Semiconductors guide'] },
    { test: /(vr|webxr|headset|3d)/, tool: ['/vr', 'VR and WebXR hub'],
      guide: ['/spatialcomputing', 'Spatial computing guide'] }
  ];
  var pick = { tool: ['/software', '60+ free tools'], guide: ['/techtopics', '35+ tech guides'] };
  for (var i = 0; i < PICKS.length; i++) {
    if (PICKS[i].test.test(hay)) { pick = PICKS[i]; break; }
  }

  var section = document.createElement('section');
  section.className = 'dih-next';
  section.setAttribute('aria-labelledby', 'dihNextTitle');
  var shareUrl = encodeURIComponent(location.href);
  var shareTitle = encodeURIComponent(((document.title || '').split(' | ')[0] || 'Digital Infohub').slice(0, 120));
  section.innerHTML =
    '<div class="dih-next-head">' +
      '<span class="dih-eyebrow">Keep exploring</span>' +
      '<h2 id="dihNextTitle">Your next step</h2>' +
    '</div>' +
    '<div class="dih-next-grid">' +
      '<a class="dih-next-card" href="' + pick.tool[0] + '"><span aria-hidden="true">🛠️</span><strong>' + pick.tool[1] + '</strong><em>A tool for the job →</em></a>' +
      '<a class="dih-next-card" href="' + pick.guide[0] + '"><span aria-hidden="true">🧠</span><strong>' + pick.guide[1] + '</strong><em>Read the context →</em></a>' +
      '<a class="dih-next-card" href="/quiz"><span aria-hidden="true">🎯</span><strong>Test your read</strong><em>Five quick questions →</em></a>' +
    '</div>' +
    '<div class="dih-share-row">' +
      '<button type="button" data-dih-copy>🔗 Copy link</button>' +
      '<a href="https://twitter.com/intent/tweet?url=' + shareUrl + '&text=' + shareTitle + '" target="_blank" rel="noopener noreferrer">Share on X</a>' +
      '<a href="/community/post?share=' + shareUrl + '">Share to Community</a>' +
      '<a class="dih-share-tip" href="https://www.paypal.com/ncp/payment/T7DTEU8HG54PJ" target="_blank" rel="noopener noreferrer">💛 Tip via PayPal</a>' +
    '</div>' +
    '<p class="dih-next-services">Need a custom website, design or tech feature? ' +
      '<a href="/services">Explore Digital Infohub Services →</a>, or ' +
      '<a href="/shop">browse the shop for software, tech picks, our book and merch →</a></p>';

  var anchor = document.querySelector('.dih-explore');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
  else {
    var footer = document.querySelector('.dih-footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
  }

  section.addEventListener('click', function (e) {
    if (!e.target.closest('[data-dih-copy]')) return;
    var btn = e.target.closest('[data-dih-copy]');
    var done = function () { btn.textContent = '✓ Link copied'; setTimeout(function () { btn.textContent = '🔗 Copy link'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href).then(done, function () { window.prompt('Copy this link', location.href); });
    } else {
      window.prompt('Copy this link', location.href);
    }
  });
})();

/* Digi is a viewport-height chat. Measure the real top bar so the stage fits
   exactly, and let the page scroll to the partner unit below it. */
(function () {
  'use strict';
  if (!document.body.classList.contains('dg-page')) return;
  function size() {
    var top = document.querySelector('.dg-top');
    var composer = document.querySelector('.dg-composer-wrap');
    document.documentElement.style.setProperty('--dg-top-h', (top ? Math.round(top.getBoundingClientRect().height) : 118) + 'px');
    document.documentElement.style.setProperty('--dg-composer-h', (composer ? Math.round(composer.getBoundingClientRect().height) : 96) + 'px');
  }
  size();
  window.addEventListener('resize', size);
  window.addEventListener('load', size);
  setTimeout(size, 400);
  setTimeout(size, 1200);
  var composer = document.querySelector('.dg-composer-wrap');
  if (composer && 'ResizeObserver' in window) new ResizeObserver(size).observe(composer);
})();

/* -------------------------------------------------------------------------
   Storefront, promo bar & copy-email helpers (v20261228)
   Loaded on every page that carries the shared chrome.
   ------------------------------------------------------------------------- */
(function () {
  'use strict';
  var root = document.documentElement;

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }

  /* ------------------------------------------------ £1 promo bar dismiss */
  function initPromo() {
    var promo = document.querySelector('[data-dih-promo]');
    if (!promo) return;
    var key = promo.getAttribute('data-promo-key');
    if (!key) return;
    var ms = parseInt(promo.getAttribute('data-promo-ms'), 10) || 7 * 86400000;
    function remove() { if (promo.parentNode) promo.parentNode.removeChild(promo); }
    if (root.getAttribute('data-promo') === 'off' || +read(key) > Date.now()) {
      remove();
      return;
    }
    promo.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-dih-promo-close]');
      if (!btn) return;
      write(key, String(Date.now() + ms));
      var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) { remove(); return; }
      promo.classList.add('is-closing');
      var finished = false;
      function end() {
        if (finished) return;
        finished = true;
        remove();
      }
      promo.addEventListener('transitionend', function (ev) { if (ev.target === promo) end(); });
      setTimeout(end, 480);
    });
  }

  /* ------------------------------------------------ copy email buttons */
  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { legacy(); });
    } else {
      legacy();
    }
    function legacy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e) { done(false); }
    }
  }

  function initCopyEmail() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-dih-copy-email]');
      if (!btn) return;
      var email = btn.getAttribute('data-dih-copy-email') || 'services@digitalinfohub.net';
      var holder = btn.closest('.dih-email-row') || btn.parentNode;
      var status = holder ? holder.querySelector('.dih-copy-status') : null;
      if (!status) status = document.querySelector('.dih-copy-status');
      var label = btn.querySelector('.dih-copy-label');
      copyText(email, function (ok) {
        if (!ok) { window.prompt('Copy this email address', email); return; }
        btn.classList.add('is-copied');
        if (label) label.textContent = 'Copied!';
        if (status) status.textContent = 'Email copied to clipboard';
        if (btn._copyTimer) clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(function () {
          btn.classList.remove('is-copied');
          if (label) label.textContent = 'Copy Email';
          if (status) status.textContent = '';
        }, 2400);
      });
    });
  }

  /* --------------------------------------------- header scroll shadow */
  function initHeaderScroll() {
    var header = document.querySelector('.dih-header');
    if (!header) return;
    var upd = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    upd();
    window.addEventListener('scroll', upd, { passive: true });
  }

  /* ------------------------------------------------ mega menu on hover */
  function initMegaHover() {
    var toggle = document.querySelector('[data-dih-mega-toggle]');
    var mega = document.getElementById('dihMega');
    var header = document.querySelector('.dih-header');
    if (!toggle || !mega || !header) return;
    var mq = window.matchMedia('(hover: hover) and (min-width: 921px)');
    var hoverOpened = false;
    var timer = null;
    function open() {
      if (!mega.hidden) return;
      mega.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('dih-mega-open');
      hoverOpened = true;
    }
    function close() {
      if (mega.hidden) return;
      mega.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('dih-mega-open');
      hoverOpened = false;
    }
    header.addEventListener('mouseover', function (e) {
      if (!mq.matches) return;
      if (e.target.closest('[data-dih-mega-toggle]') || e.target.closest('#dihMega')) {
        clearTimeout(timer);
        open();
      }
    });
    function leave() {
      if (!mq.matches || !hoverOpened) return;
      clearTimeout(timer);
      timer = setTimeout(close, 170);
    }
    header.addEventListener('mouseleave', leave);
    mega.addEventListener('mouseenter', function () { clearTimeout(timer); });
    mega.addEventListener('mouseleave', leave);
    /* A click on a hover-opened menu pins it open instead of closing it. */
    toggle.addEventListener('click', function (e) {
      if (mq.matches && hoverOpened && !mega.hidden) {
        e.preventDefault();
        e.stopImmediatePropagation();
        hoverOpened = false;
      }
    }, true);
    document.addEventListener('click', function (e) {
      if (mega.hidden) return;
      if (!e.target.closest('#dihMega') && !e.target.closest('[data-dih-mega-toggle]')) hoverOpened = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') hoverOpened = false;
      if (e.key === 'Tab' && !mega.hidden) hoverOpened = false;
    });
  }

  function init() {
    initPromo();
    initCopyEmail();
    initHeaderScroll();
    initMegaHover();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
