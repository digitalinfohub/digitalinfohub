/* Digital Infohub — shared behaviour for every page. */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'dih_theme';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, String(value));
    } catch (e) {
      return null;
    }
  }

  /* ---------------------------------------------------------------- theme */
  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-dih', '');
    document.querySelectorAll('[data-dih-theme]').forEach(function (btn) {
      /* The sun/moon SVGs swap with CSS from the data-theme attribute. */
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      btn.title = btn.getAttribute('aria-label');
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#07070c' : '#f6f7fb');
  }

  function initTheme() {
    var saved = store(THEME_KEY);
    applyTheme(saved === 'light' ? 'light' : 'dark');
    document.querySelectorAll('[data-dih-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        store(THEME_KEY, next);
        applyTheme(next);
        haptic();
      });
    });
  }

  function haptic() {
    if (navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
  }

  /* --------------------------------------------------------------- drawer */
  function initDrawer() {
    var burger = document.getElementById('dihBurger');
    var drawer = document.getElementById('dihDrawer');
    if (!burger || !drawer) return;
    /* The menu must survive a page that includes this file twice: two click
       handlers would toggle it open and shut in the same tap. */
    if (drawer.dataset.dihDrawerReady) return;
    drawer.dataset.dihDrawerReady = '1';

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    }

    burger.addEventListener('click', function () { setOpen(!drawer.classList.contains('open')); haptic(); });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || e.target.closest('[data-dih-close]')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) setOpen(false);
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && drawer.classList.contains('open')) setOpen(false);
    });
  }

  /* ---------------------------------------------------------- active link */
  function initActiveNav() {
    var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
    if (path === '/index') path = '/';
    /* Pages that live under a section without sharing its URL prefix still
       need the right item highlighted. */
    if (/^\/post(\/|$)/.test(path)) path = '/blog';
    else if (/^\/vrgames(\/|$)/.test(path)) path = '/vr';
    else if (/^\/vrexperiences(\/|$)/.test(path)) path = '/vr';
    else if (/^\/vr(\/|$)/.test(path)) path = '/vr';
    else if (/^\/tool-/.test(path) || path === '/expense-tracker' || path === '/extension') path = '/software';
    document.querySelectorAll('[data-dih-nav], #dihDrawer').forEach(function (scope) {
      scope.querySelectorAll('a[href]').forEach(function (a) {
        var href = (a.getAttribute('href') || '').split('#')[0].replace(/\/+$/, '').replace(/\.html$/, '');
        if (!href || href.charAt(0) !== '/') return;
        if (href === '/') {
          if (path === '/') { a.classList.add('is-active'); a.setAttribute('aria-current', 'page'); }
        } else if (path === href || path.indexOf(href + '/') === 0) {
          a.classList.add('is-active');
          a.setAttribute('aria-current', 'page');
        }
      });
    });
  }

  /* --------------------------------------------------------- reveal anims */
  function initReveal() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var selectors = [
      'main > section', '.shell > .section', '.article > header', '.post-header',
      '.dih-explore', '.dih-footer-inner > *', '.folder-card', '.topic-card',
      '.service-card', '.product-card', '.tool-card', '.card', '.cab', '.guide-card',
      '.hero', '.home-section', '.pulse', '.section', '.dih-gallery-card'
    ];
    var nodes = [];
    selectors.forEach(function (sel) {
      try {
        document.querySelectorAll(sel).forEach(function (n) {
          if (n.closest('.dih-header, .dih-footer, .dih-drawer, .chat-container')) return;
          if (nodes.indexOf(n) === -1) nodes.push(n);
        });
      } catch (e) {}
    });
    if (!nodes.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    nodes.forEach(function (n, i) {
      if (n.classList.contains('dih-anim')) return;
      n.classList.add('dih-anim');
      n.style.setProperty('--dih-delay', Math.min(i % 4, 3) * 0.06 + 's');
      io.observe(n);
    });
  }

  /* ----------------------------------------------------- reading progress */
  function initProgress() {
    var isArticle = document.querySelector('article');
    if (!isArticle || location.pathname === '/' || /^\/($|index)/.test(location.pathname)) return;
    var bar = document.createElement('div');
    bar.className = 'dih-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var ticking = false;
    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
      bar.style.width = pct + '%';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* --------------------------------------------------------- back to top */
  function initTop() {
    var btn = document.createElement('button');
    btn.className = 'dih-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML = '↑';
    document.body.appendChild(btn);
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
    var show = function () { btn.classList.toggle('show', window.scrollY > 700); };
    window.addEventListener('scroll', show, { passive: true });
    show();
  }

  /* --------------------------------------------------------------- toast */
  function toast(message) {
    var el = document.getElementById('dihToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'dihToast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.classList.remove('show'); }, 3600);
  }
  window.dihToast = toast;

  /* ------------------------------------------- install / bookmark prompt */
  function initInstall() {
    var KEY = 'dih_install_prompt';
    var homePath = location.pathname === '/' || /\/index\.html$/.test(location.pathname);
    if (!homePath) return;
    if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return;
    if (window.navigator.standalone) return;

    var last = parseInt(store(KEY) || '0', 10);
    if (last && Date.now() - last < 1000 * 60 * 60 * 24 * 14) return;

    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    var isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

    var card = document.createElement('div');
    card.className = 'dih-install';
    card.setAttribute('role', 'dialog');
    card.setAttribute('aria-label', 'Save Digital Infohub');
    card.innerHTML =
      '<img src="/assets/logo.png" alt="Digital Infohub" width="44" height="44">' +
      '<div class="dih-install-body">' +
        '<strong>' + (isMobile ? 'Add Digital Infohub to your home screen' : 'Keep Digital Infohub one click away') + '</strong>' +
        '<p>' + (isIOS
          ? 'Tap the Share button, then <b>Add to Home Screen</b> for instant access to daily tech intel.'
          : isMobile
            ? 'Open your browser menu and choose <b>Add to Home screen</b> to get the daily briefing in one tap.'
            : 'Press <kbd>Ctrl</kbd> + <kbd>D</kbd> (<kbd>⌘</kbd> + <kbd>D</kbd> on Mac) to bookmark the hub.') +
        '</p>' +
        '<div class="dih-install-actions">' +
          '<button type="button" class="dih-install-btn" data-install-ok>Got it</button>' +
          '<button type="button" class="dih-install-btn ghost" data-install-later>Later</button>' +
        '</div>' +
      '</div>' +
      '<button type="button" class="dih-install-close" aria-label="Close">✕</button>';
    document.body.appendChild(card);

    var shown = false;
    function show() {
      if (shown || document.body.classList.contains('digi-on')) return;
      shown = true;
      card.classList.add('show');
      setTimeout(function () { hide(KEY); }, 22000);
    }
    function hide(key) {
      card.classList.remove('show');
      store(key || KEY, Date.now());
      setTimeout(function () { card.remove(); }, 400);
    }
    card.querySelector('[data-install-ok]').addEventListener('click', function () { hide(); });
    card.querySelector('[data-install-later]').addEventListener('click', function () {
      store(KEY, 0);
      card.classList.remove('show');
      setTimeout(function () { card.remove(); }, 400);
    });
    card.querySelector('.dih-install-close').addEventListener('click', function () { hide(); });

    var timer = setTimeout(show, 14000);
    window.addEventListener('scroll', function () {
      if (!shown && window.scrollY > 900) { clearTimeout(timer); show(); }
    }, { passive: true });
  }

  /* ------------------------------------------------------- what's new popup */
  function initPulse() {
    var KEY = 'dih_pulse_seen';
    if (/^\/(privacy-policy|subscribe)/.test(location.pathname)) return;
    var onboarding = document.getElementById('onboarding');
    if (onboarding && !onboarding.classList.contains('hidden')) return;
    var last = parseInt(store(KEY) || '0', 10);
    if (last && Date.now() - last < 1000 * 60 * 60 * 24 * 3) return;

    var items = [
      {
        img: 'https://images.unsplash.com/photo-1677442135703-1787eea5ce01?w=140&h=140&fit=crop&auto=format&q=70',
        kicker: 'AI · 4 min read',
        title: 'Inside the AI brain',
        text: 'What large models actually learn, and where a human still has to check the work.',
        href: '/artificialintelligence',
        cta: 'Read the AI guide'
      },
      {
        img: 'https://images.unsplash.com/photo-1590859808308-3d2d9c515b1a?w=140&h=140&fit=crop&auto=format&q=70',
        kicker: 'Markets · live dashboard',
        title: 'Crypto and stock graphs, without the noise',
        text: 'CoinCompass now plots the trend beside the price, so context comes first.',
        href: '/coincompass',
        cta: 'Open CoinCompass'
      },
      {
        img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=140&h=140&fit=crop&auto=format&q=70',
        kicker: 'Security · 5 min read',
        title: 'Security is an identity problem',
        text: 'Most breaches start with a stolen session, not a broken firewall.',
        href: '/cybersecurity',
        cta: 'Read the security guide'
      },
      {
        img: 'https://images.unsplash.com/photo-1644088379091-d574269d422f?w=140&h=140&fit=crop&auto=format&q=70',
        kicker: 'Tech trends · analysis',
        title: 'The stories shaping tech right now',
        text: 'AI capex, on-device inference and the security spending shift, in one briefing.',
        href: '/blog',
        cta: 'Open today\'s briefing'
      }
    ];
    var item = items[Math.floor(Math.random() * items.length)];
    var el = document.createElement('aside');
    el.className = 'dih-pulse';
    el.setAttribute('aria-label', 'What is new at Digital Infohub');
    el.innerHTML =
      '<img src="' + item.img + '" alt="" width="62" height="62" loading="lazy">' +
      '<div class="dih-pulse-body">' +
        '<span class="dih-pulse-kicker">' + item.kicker + '</span>' +
        '<strong class="dih-pulse-title">' + item.title + '</strong>' +
        '<span class="dih-pulse-text">' + item.text + '</span>' +
        '<a class="dih-pulse-link" href="' + item.href + '">' + item.cta + ' →</a>' +
      '</div>' +
      '<button type="button" class="dih-pulse-close" aria-label="Close what is new">✕</button>';
    document.body.appendChild(el);

    var dismissed = false;
    function show() {
      if (dismissed || document.body.classList.contains('digi-on') || el.classList.contains('show')) return;
      el.classList.add('show');
    }
    function close() {
      if (dismissed) return;
      dismissed = true;
      el.classList.remove('show');
      store(KEY, Date.now());
      setTimeout(function () { el.remove(); }, 450);
    }
    el.querySelector('.dih-pulse-close').addEventListener('click', close);
    el.querySelector('.dih-pulse-link').addEventListener('click', function () { store(KEY, Date.now()); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && el.classList.contains('show')) close();
    });

    /* Calm by default: one small card, late in the visit, easy to dismiss. */
    var timer = setTimeout(show, 45000);
    window.addEventListener('scroll', function () {
      if (window.scrollY > 2200) { clearTimeout(timer); show(); }
    }, { passive: true });
  }

  /* ------------------------------------------------------- Ask Digi launcher */
  function initAskDigi() {
    var path = location.pathname.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
    if (path === '/index') path = '/';
    /* /digi is the full experience; it does not need a second way in. */
    if (path === '/digi' || window.__dihAskLoaded) return;
    window.__dihAskLoaded = true;

    var launch = document.createElement('div');
    launch.className = 'dih-ask-launch';
    launch.innerHTML =
      '<button type="button" class="dih-ask-pill" id="dihAskOpen" aria-haspopup="dialog" aria-controls="dihAskOverlay">' +
        '<span class="dih-ask-spark" aria-hidden="true">✨</span>' +
        '<span class="dih-ask-label">Ask Digi <b>anything</b></span>' +
        '<span class="dih-ask-key" aria-hidden="true">Ask</span>' +
      '</button>';
    document.body.appendChild(launch);

    var overlay = document.createElement('div');
    overlay.className = 'dih-ask-overlay';
    overlay.id = 'dihAskOverlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="dih-ask-modal" role="dialog" aria-modal="true" aria-labelledby="dihAskTitle">' +
        '<button type="button" class="dih-ask-close" id="dihAskClose" aria-label="Close Ask Digi">✕</button>' +
        '<div class="dih-ask-art" aria-hidden="true">' +
          '<img src="/assets/digi.png" alt="" width="92" height="112" decoding="async">' +
        '</div>' +
        '<span class="dih-ask-kicker"><span class="dih-ask-pip"></span> DIGI · AI GUIDE</span>' +
        '<h2 id="dihAskTitle">Ask Digi <span>anything.</span></h2>' +
        '<p class="dih-ask-sub">Tech news, markets, development, design, everyday questions — <b>and so much more.</b> Digi answers clearly, then shows you the best of Digital Infohub.</p>' +
        '<form class="dih-ask-form" action="/digi" method="get" id="dihAskForm" role="search">' +
          '<input class="dih-ask-input" id="dihAskInput" name="q" type="search" placeholder="e.g. Explain AI agents, or how are the markets doing?" aria-label="Ask Digi a question" autocomplete="off" maxlength="500">' +
          '<button class="dih-ask-submit" type="submit">Ask <span aria-hidden="true">→</span></button>' +
        '</form>' +
        '<div class="dih-ask-chips">' +
          '<button type="button" data-ask-q="What&#39;s happening in tech today?">📰 Tech news</button>' +
          '<button type="button" data-ask-q="How are the markets doing right now?">📈 Markets</button>' +
          '<button type="button" data-ask-q="Explain quantum computing simply">⚛️ Explain quantum</button>' +
          '<button type="button" data-ask-q="Help me choose a laptop for work and study">💻 Pick a laptop</button>' +
        '</div>' +
        '<p class="dih-ask-note">Free · no signup · live AI with a built-in backup</p>' +
      '</div>';
    document.body.appendChild(overlay);

    var btn = document.getElementById('dihAskOpen');
    var closeBtn = document.getElementById('dihAskClose');
    var form = document.getElementById('dihAskForm');
    var input = document.getElementById('dihAskInput');
    var open = false;

    function go(q) {
      q = String(q || '').replace(/\s+/g, ' ').trim();
      location.href = q ? '/digi?q=' + encodeURIComponent(q.slice(0, 500)) : '/digi';
    }

    function openOverlay() {
      open = true;
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.classList.add('dih-ask-open');
      setTimeout(function () { if (input) input.focus({ preventScroll: true }); }, 80);
    }
    function closeOverlay() {
      open = false;
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('dih-ask-open');
      if (btn) btn.focus({ preventScroll: true });
    }
    function checkVisibility() {
      if (!btn) return;
      var doc = document.documentElement;
      var isHome = location.pathname === '/' || /\/index\.html$/.test(location.pathname);
      /* The homepage already has the big hero composer at the top, so its
         floating pill only returns near the bottom of the page. */
      var nearTop = !isHome && window.scrollY < 230;
      var nearBottom = window.scrollY + window.innerHeight > doc.scrollHeight - 900;
      launch.classList.toggle('is-on', !open && (nearTop || nearBottom));
    }

    if (btn) btn.addEventListener('click', openOverlay);
    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeOverlay(); });
    if (form) form.addEventListener('submit', function (e) {
      e.preventDefault();
      go(input.value);
    });

    document.querySelectorAll('[data-ask-q]').forEach(function (chip) {
      chip.addEventListener('click', function () { go(chip.getAttribute('data-ask-q')); });
    });

    /* The homepage (and any future page) can hand a query straight to Digi. */
    document.querySelectorAll('form[data-ask-digi]').forEach(function (pageForm) {
      pageForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var field = pageForm.querySelector('input[name="q"]');
        go(field ? field.value : '');
      });
    });

    document.addEventListener('keydown', function (e) {
      /* Ctrl/Cmd+K belongs to universal search (assets/explore.js). Only fall
         back to this dialog if that module failed to load. */
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (window.__dihExploreLoaded) return;
        e.preventDefault();
        if (open) closeOverlay(); else openOverlay();
      }
      if (e.key === 'Escape' && open) closeOverlay();
    });

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { checkVisibility(); ticking = false; });
    }, { passive: true });
    window.addEventListener('resize', checkVisibility);
    checkVisibility();
  }

  /* --------------------------------------------------- daily visit streak */
  function initStreak() {
    var key = 'dih_streak';
    var today = new Date().toDateString();
    var raw = null;
    try { raw = JSON.parse(store(key) || 'null'); } catch (e) {}
    if (!raw || raw.day !== today) {
      var yesterday = new Date(Date.now() - 86400000).toDateString();
      var count = raw && raw.day === yesterday ? (raw.count || 1) + 1 : 1;
      store(key, JSON.stringify({ day: today, count: count }));
      if (count >= 3) {
        setTimeout(function () { toast('🔥 ' + count + '-day streak — welcome back to the hub.'); }, 4800);
      }
    }
  }


  /* Fall back to a local brand image if a thumbnail ever 404s. */
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el.tagName === 'IMG' && !el.dataset.dihFallback && /\/(assets\/blog|images\.unsplash|static\.wixstatic)/.test(el.src || '')) {
      el.dataset.dihFallback = '1';
      el.src = '/assets/blog/fallback.jpg';
    }
  }, true);

  /* --------------------------------------------------------------- share */
  function initShare() {
    var btn = document.querySelector('[data-dih-share]');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var payload = {
        title: document.title,
        text: 'Clear, practical tech from Digital Infohub',
        url: location.href
      };
      /* The share sheet works everywhere, including desktop browsers where
         navigator.share exists but silently rejects without a target. */
      if (window.DIH && typeof window.DIH.share === 'function') {
        window.DIH.share(payload.title, payload.url, payload.text);
        return;
      }
      if (navigator.share) {
        navigator.share(payload).catch(function () { copyLink(payload.url); });
        return;
      }
      copyLink(payload.url);
    });
  }

  function copyLink(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () {
        toast('Link copied — send it to a friend.');
      }, function () { toast(url); });
    } else {
      toast(url);
    }
  }

  /* ------------------------------------------------------------- bootstrap */
  initTheme();
  initDrawer();
  initActiveNav();
  initReveal();
  initProgress();
  initTop();
  initInstall();
  initStreak();
  initAskDigi();
  initPulse();
  initShare();

  /* Keep the page in sync with a theme change made by legacy page scripts. */
  document.querySelectorAll('[data-dih-theme]').forEach(function () {});
})();

/* The hub layer adds interest logging, sound, the share sheet and the
   Hub Guide. It is loaded on every page, after the shared chrome. */
(function () {
  if (window.__dihHubLoaded) return;
  var script = document.createElement('script');
  script.src = '/assets/hub.js?v=20261210';
  script.defer = true;
  document.head.appendChild(script);
})();

/* Install prompt + dialog, available on every page (the /app page needs it). */
(function () {
  if (window.__dihPwaScript) return;
  window.__dihPwaScript = true;
  var script = document.createElement('script');
  script.src = '/assets/pwa.js?v=20261202';
  script.defer = true;
  document.head.appendChild(script);
})();

/* "Did you know" card: one rotating note per visit, wrapped around a normal
   in-page ad unit. In flow, never an overlay — see assets/signal.js. */
(function () {
  if (window.__dihSignalLoaded) return;
  window.__dihSignalLoaded = true;
  var script = document.createElement('script');
  script.src = '/assets/signal.js?v=20261204';
  script.defer = true;
  document.head.appendChild(script);
})();

/* Digi is deliberately separate from the legacy chrome script. */
(function () {
  if (window.__dihDigiLoaded) return;
  var script = document.createElement('script');
  script.src = '/assets/digi.js?v=20261210';
  script.defer = true;
  document.head.appendChild(script);
})();

/* Exploration layer: universal search, saved pages, Your hub and related
   picks. Kept separate so a failure there cannot break the page chrome. */
(function () {
  if (window.__dihExploreLoaded) return;
  var script = document.createElement('script');
  script.src = '/assets/explore.js?v=20261219';
  script.defer = true;
  document.head.appendChild(script);
})();

/* ------------------------------------------- personalized hub (local only)
   Reads localStorage['dih_hub_profile'] if the visitor has built one, applies
   their accent to the shared chrome, adds a Settings entry to the drawer and
   remembers the last four item pages for the homepage's "pick up where you
   left off" strip. No network, no tracking — the same local profile the feed,
   Digi and Terminal Mode use. */
(function () {
  'use strict';
  var KEY = 'dih_hub_profile';
  var RECENT = 'dih_recent';
  var HUBS = ['/', '/index.html', '/blog', '/news', '/software', '/games', '/vr', '/techproducts',
    '/coincompass', '/techtopics', '/app', '/about', '/contact', '/services', '/subscribe',
    '/quiz', '/extension', '/advertise', '/privacy-policy', '/settings', '/settings.html', '/offline'];

  function readProfile() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  function applySavedAccent() {
    var p = readProfile();
    if (!p || typeof p.color !== 'string') return;
    var raw = p.color.trim().replace('#', '');
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) return;
    if (raw.length === 3) raw = raw.split('').map(function (c) { return c + c; }).join('');
    var h = '#' + raw.toLowerCase();
    var rgb = [parseInt(raw.slice(0, 2), 16), parseInt(raw.slice(2, 4), 16), parseInt(raw.slice(4, 6), 16)];
    function lin(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    var lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
    var ink = lum > 0.42 ? '#12161f' : '#ffffff';
    var root = document.documentElement;
    root.style.setProperty('--hub-accent', h);
    root.style.setProperty('--hub-accent-contrast', ink);
    root.style.setProperty('--hub-accent-soft', 'rgba(' + rgb.join(',') + ',0.14)');
    root.style.setProperty('--hub-accent-line', 'rgba(' + rgb.join(',') + ',0.42)');
    var style = document.getElementById('dih-hub-accent');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dih-hub-accent';
      document.head.appendChild(style);
    }
    style.textContent = '.dih-btn-primary{background:linear-gradient(135deg,' + h +
      ',color-mix(in srgb,' + h + ' 74%,#000))!important;color:' + ink +
      '!important;border-color:transparent!important}';
  }

  function addSettingsLink() {
    var sub = document.querySelector('.dih-drawer-sub');
    if (!sub || sub.querySelector('[data-dih-settings]')) return;
    var a = document.createElement('a');
    a.className = 'dih-drawer-link';
    a.href = '/settings';
    a.setAttribute('data-dih-settings', '');
    a.textContent = '⚙️ Settings & feed';
    sub.appendChild(a);
  }

  function recordVisit() {
    var path = location.pathname;
    if (HUBS.indexOf(path) > -1) return;
    var title = (document.title || '').split(' | ')[0].split(' — ')[0].trim();
    if (!title) return;
    var list = [];
    try { list = JSON.parse(localStorage.getItem(RECENT) || '[]'); } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];
    list = list.filter(function (r) { return r && r.url !== path; });
    list.unshift({ url: path, title: title.slice(0, 90), ts: Date.now() });
    list = list.slice(0, 4);
    try { localStorage.setItem(RECENT, JSON.stringify(list)); } catch (e) {}
  }

  function addFooterSettings() {
    var nav = document.querySelector('.dih-footer-bottom nav');
    if (!nav || nav.querySelector('[data-dih-footer-settings]')) return;
    var a = document.createElement('a');
    a.href = '/settings';
    a.setAttribute('data-dih-footer-settings', '');
    a.textContent = 'Settings';
    nav.appendChild(a);
  }

  /* -------------------------------------------------------------- language */
  /* One switcher for the whole site. The chosen code lands in
     localStorage['dih_lang'], sets <html lang> and fires `dih:langchange`,
     which assets/hub-lang.js, assets/home-lang.js and the recommendation
     scoring listen to. Only the four priority languages are offered: every
     other market the site reaches is served by English. */
  var LANG_KEY = 'dih_lang';
  var docEl = document.documentElement;
  var LANGS = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'ja', label: '日本語', short: 'JA' },
    { code: 'de', label: 'Deutsch', short: 'DE' },
    { code: 'ko', label: '한국어', short: 'KO' }
  ];
  var LANG_CODES = LANGS.map(function (l) { return l.code; });

  /* Only pages that really translate opt in (the homepage sets
     window.DIH_LANG_SCOPE = 'full'). Everywhere else the switcher is replaced
     by a one-line note, because a control that changes nothing is a lie. */
  var LANG_PAGE = window.DIH_LANG_SCOPE === 'full';
  var ORIGINAL_META = null;
  /* Six Japanese tool pages are written in Japanese and say so in <html lang>.
     They are not "English pages with a switcher missing": keep their language,
     and never describe them as English. */
  var AUTHORED = (docEl.getAttribute('lang') || 'en').toLowerCase().slice(0, 2);

  /* Localized titles and descriptions for the pages whose copy really is
     translated. Content pages (guides, articles) stay in their own language. */
  var LANG_META = {
    '/': {
      ja: {
        title: 'Digital Infohub — 物理の世界に、デジタルの相方を',
        desc: '机の上の請求書も、写真の箱も、頭の中のメロディも、ブラウザの中で使える形に。無料ツール60以上、やさしい技術ガイド35本、ライブ相場、歩いて入れるVR。登録は不要です。'
      },
      de: {
        title: 'Digital Infohub — die physische Welt, mit einem digitalen Zwilling',
        desc: 'Rechnungen, Fotos, Notizen und Reisepläne bekommen im Browser eine nutzbare digitale Fassung: über 60 kostenlose Werkzeuge, 35 verständliche Leitfäden, Live-Märkte und VR. Ohne Anmeldung.'
      },
      ko: {
        title: 'Digital Infohub — 일상의 물건에 디지털 짝을',
        desc: '종이 영수증, 사진, 메모, 여행 계획을 브라우저에서 바로 쓸 수 있는 디지털 형태로. 무료 도구 60개 이상, 쉬운 기술 가이드 35편, 실시간 시세, 설치 없이 즐기는 VR. 가입 없이 무료.'
      }
    },
    /* The community pages are English-only (their chat and posting UI is not
       translated), so they deliberately have no localized title. */
  };

  function langCode() {
    var code = '';
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q && LANG_CODES.indexOf(q) > -1) return q;
      code = localStorage.getItem(LANG_KEY) || '';
    } catch (e) {}
    if (LANG_CODES.indexOf(code) > -1) return code;
    var nav = (navigator.language || 'en').toLowerCase();
    if (nav.indexOf('ja') === 0) return 'ja';
    if (nav.indexOf('de') === 0) return 'de';
    if (nav.indexOf('ko') === 0) return 'ko';
    return 'en';
  }

  function langMeta(code) {
    var path = location.pathname.replace(/\/index\.html$/, '/');
    if (path.length > 1) path = path.replace(/\/$/, '');
    var page = LANG_META[path];
    return (page && page[code]) || null;
  }

  function setMeta(sel, attr, value) {
    var el = document.querySelector(sel);
    if (el && value) el.setAttribute(attr, value);
  }

  /* Keep the authored English head so switching back to English restores it
     instead of leaving the last translation behind. */
  function rememberMeta() {
    if (ORIGINAL_META) return;
    var pick = function (sel) {
      var el = document.querySelector(sel);
      return el ? el.getAttribute('content') : '';
    };
    ORIGINAL_META = {
      title: document.title,
      desc: pick('meta[name="description"]'),
      ogTitle: pick('meta[property="og:title"]'),
      ogDesc: pick('meta[property="og:description"]')
    };
  }

  function applyLangMeta(code) {
    var meta = langMeta(code);
    var locale = { en: 'en_US', ja: 'ja_JP', de: 'de_DE', ko: 'ko_KR' }[code] || 'en_US';
    setMeta('meta[property="og:locale"]', 'content', locale);
    if (!meta) {
      if (code === 'en' && ORIGINAL_META) {
        document.title = ORIGINAL_META.title;
        setMeta('meta[name="description"]', 'content', ORIGINAL_META.desc);
        setMeta('meta[property="og:description"]', 'content', ORIGINAL_META.ogDesc);
        setMeta('meta[name="twitter:description"]', 'content', ORIGINAL_META.ogDesc);
        setMeta('meta[property="og:title"]', 'content', ORIGINAL_META.ogTitle);
        setMeta('meta[name="twitter:title"]', 'content', ORIGINAL_META.ogTitle);
      }
      return;
    }
    document.title = meta.title;
    ['meta[name="description"]', 'meta[property="og:description"]', 'meta[name="twitter:description"]'].forEach(function (sel) {
      setMeta(sel, 'content', meta.desc);
    });
    ['meta[property="og:title"]', 'meta[name="twitter:title"]'].forEach(function (sel) {
      setMeta(sel, 'content', meta.title);
    });
  }

  function markLang(code) {
    document.querySelectorAll('[data-dih-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-dih-lang') === code ? 'true' : 'false');
    });
    var label = document.querySelector('[data-dih-lang-current]');
    if (label) {
      var hit = LANGS.filter(function (l) { return l.code === code; })[0];
      label.textContent = hit ? hit.short : 'EN';
    }
  }

  /* The chosen language is remembered even on an English-only page, so the
     next visit to the hub home opens in it; the page itself does not pretend
     to be translated. */
  function setLang(code) {
    if (LANG_CODES.indexOf(code) < 0) code = 'en';
    try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
    if (!LANG_PAGE) return;
    docEl.setAttribute('lang', code);
    docEl.setAttribute('data-lang', code);
    syncLangURL(code, true);
    applyLangMeta(code);
    markLang(code);
    document.dispatchEvent(new CustomEvent('dih:langchange', { detail: { lang: code } }));
  }

  /* ?lang= is the address of a translation: keep it in step with the choice so
     a shared link opens the same language, and point the canonical at it. */
  function syncLangURL(code, explicit) {
    var link = document.querySelector('link[rel="canonical"]');
    if (link) {
      var clean = (link.getAttribute('href') || '').split('?')[0];
      var target = code === 'en' ? clean : clean + '?lang=' + code;
      /* A plain visit to / is not a navigation to a translation: leave the
         canonical alone unless ?lang= is in the address or the visitor chose. */
      var hasParam = /(?:^|[?&])lang=/.test(location.search);
      if (!explicit && !hasParam && code !== 'en') target = clean;
      link.setAttribute('href', target);
      setMeta('meta[property="og:url"]', 'content', target);
    }
    if (!explicit || !history.replaceState) return;
    var url = new URL(location.href);
    if (code === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', code);
    history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
  }

  /* Only the header copy is ours to remove. The Settings page builds its own
     language box; deleting that left an empty 13px shell behind. */
  function dropLangSwitcher() {
    document.querySelectorAll('.dih-actions [data-dih-lang-switch]').forEach(function (box) { box.remove(); });
  }

  /* Settings keeps a real language control: on an English-only page it becomes
     a short explanation plus links to the translated home, not dead buttons. */
  function settingsLangFallback() {
    document.querySelectorAll('.hub-settings-lang').forEach(function (box) {
      if (box.getAttribute('data-dih-fallback') === '1') return;
      box.setAttribute('data-dih-fallback', '1');
      box.innerHTML = '<p class="dih-lang-hint">The hub home is published in ' +
        LANGS.filter(function (l) { return l.code !== 'en'; }).map(function (l) {
          return '<a href="/?lang=' + l.code + '" hreflang="' + l.code + '" lang="' + l.code + '">' + l.label + '</a>';
        }).join(' · ') + '. Choosing one there is remembered for your next visit; guides, tools and ' +
        'community pages stay in English.</p>';
    });
  }

  function savedLang() {
    try {
      var v = localStorage.getItem(LANG_KEY) || '';
      return LANG_CODES.indexOf(v) > -1 ? v : '';
    } catch (e) { return ''; }
  }

  function queryLang() {
    try {
      var q = new URLSearchParams(location.search).get('lang') || '';
      return LANG_CODES.indexOf(q) > -1 ? q : '';
    } catch (e) { return ''; }
  }

  function langNote(code, chosen) {
    if (!code || code === 'en') return;
    if (document.getElementById('dih-lang-note')) return;
    if (AUTHORED !== 'en') return;
    var dismissed = '';
    try { dismissed = sessionStorage.getItem('dih_lang_note') || ''; } catch (e) {}
    if (dismissed === code) return;
    var rich = LANGS.filter(function (l) { return l.code === code; })[0];
    if (!rich) return;
    var main = document.querySelector('main') || document.querySelector('.dih-main') || document.querySelector('#main');
    var note = document.createElement('div');
    note.id = 'dih-lang-note';
    note.className = 'dih-lang-note';
    note.setAttribute('role', 'note');
    note.innerHTML = '<span>' + (chosen ? 'You chose ' : 'Your browser prefers ') + '<b>' + rich.label + '</b>. This page is published in English. ' +
      '<a href="/?lang=' + code + '" hreflang="' + code + '" lang="' + code + '">Open the hub home in ' + rich.label + ' →</a></span>' +
      '<button type="button" class="dih-lang-note-x" aria-label="Hide this note">×</button>';
    note.querySelector('.dih-lang-note-x').addEventListener('click', function () {
      try { sessionStorage.setItem('dih_lang_note', code); } catch (e) {}
      note.remove();
    });
    if (main) main.insertBefore(note, main.firstChild);
    else {
      var header = document.querySelector('.dih-header') || document.body.firstElementChild;
      if (header && header.parentNode) header.parentNode.insertBefore(note, header.nextSibling);
    }
  }

  function buildLangSwitcher() {
    var actions = document.querySelector('.dih-actions');
    if (!actions || actions.querySelector('[data-dih-lang-switch]')) return;
    var box = document.createElement('div');
    box.className = 'dih-lang';
    box.setAttribute('data-dih-lang-switch', '');
    box.innerHTML =
      '<button type="button" class="dih-icon dih-lang-btn" data-dih-lang-toggle aria-haspopup="true" aria-expanded="false" aria-label="Language">' +
        '<span aria-hidden="true">🌐</span><b data-dih-lang-current>EN</b>' +
      '</button>' +
      '<div class="dih-lang-menu" data-dih-lang-menu hidden>' +
        LANGS.map(function (l) {
          return '<button type="button" data-dih-lang="' + l.code + '" lang="' + l.code + '" aria-pressed="false">' + l.label + '</button>';
        }).join('') +
      '</div>';
    var cta = actions.querySelector('.dih-cta');
    actions.insertBefore(box, cta || actions.querySelector('.dih-burger'));

    var toggle = box.querySelector('[data-dih-lang-toggle]');
    var menu = box.querySelector('[data-dih-lang-menu]');
    function close() {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) haptic();
    });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dih-lang]');
      if (!b) return;
      setLang(b.getAttribute('data-dih-lang'));
      close();
      haptic();
    });
    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
  }

  function initLang() {
    /* Where the language came from decides what the note may claim. A browser
       preference is not a choice, and must not be written to storage as one. */
    var chosen = savedLang() || queryLang();
    var code = langCode();
    rememberMeta();
    if (chosen) {
      try { localStorage.setItem(LANG_KEY, chosen); } catch (e) {}
    }
    if (!LANG_PAGE) {
      /* A page authored in another language keeps it. An English page says so
         in the markup and in one line of text, and never marks the document as
         a language it is not written in. */
      var localeOf = { en: 'en_US', ja: 'ja_JP', de: 'de_DE', ko: 'ko_KR' };
      docEl.setAttribute('lang', AUTHORED || 'en');
      docEl.removeAttribute('data-lang');
      setMeta('meta[property="og:locale"]', 'content', localeOf[AUTHORED] || 'en_US');
      dropLangSwitcher();
      settingsLangFallback();
      langNote(code, !!chosen);
      return;
    }
    docEl.setAttribute('lang', code);
    docEl.setAttribute('data-lang', code);
    buildLangSwitcher();
    markLang(code);
    syncLangURL(code, false);
    /* Pages that paint their own copy (homepage, hub feed) read the same key at
       boot; this only re-applies the meta tags those pages did not touch. */
    applyLangMeta(code);
  }

  window.DIH_LANG = {
    key: LANG_KEY,
    scope: LANG_PAGE ? 'full' : 'page',
    codes: LANG_CODES.slice(),
    langs: LANGS.slice(),
    lang: langCode,
    set: setLang,
    meta: langMeta
  };

  function boot() {
    applySavedAccent();
    addSettingsLink();
    addFooterSettings();
    recordVisit();
    initLang();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
