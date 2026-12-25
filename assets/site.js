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

    function focusables() {
      return Array.prototype.slice.call(drawer.querySelectorAll('a[href], button:not([disabled]), summary'))
        .filter(function (el) { return el.getClientRects().length > 0; });
    }

    function setOpen(open) {
      drawer.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        setTimeout(function () { var first = focusables()[0]; if (first) first.focus(); }, 40);
      } else if (drawer.contains(document.activeElement)) {
        burger.focus();
      }
    }

    burger.addEventListener('click', function () { setOpen(!drawer.classList.contains('open')); haptic(); });
    document.querySelectorAll('[data-dih-more]').forEach(function (btn) {
      if (btn.dataset.dihMoreReady) return;
      btn.dataset.dihMoreReady = '1';
      btn.addEventListener('click', function () { setOpen(!drawer.classList.contains('open')); haptic(); });
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || e.target.closest('[data-dih-close]')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('open')) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && drawer.classList.contains('open')) setOpen(false);
    });
  }

  /* Topic guides live at the site root, so the primary nav needs a list to
     keep "Guides" marked as the current section on them. */
  var _TOPIC_SLUGS = ['artificialintelligence', 'machinelearning', 'blockchain',
    'cloudcomputing', 'cybersecurity', 'internetofthings', 'quantumcomputing',
    'bigdata', 'virtualreality', '5gnetworks', 'apis', 'devops', 'opensource',
    'robotics', 'edgecomputing', 'web3', 'semiconductors', '3dprinting',
    'biotechnology', 'greentechnology', 'digitaltwins', 'zerotrustsecurity',
    'serverlesscomputing', 'neuromorphiccomputing', 'augmentedreality', 'drones',
    'nanotechnology', 'spacetechnology', 'wearabletechnology', 'smartcities',
    'spatialcomputing', 'autonomousvehicles', 'digitalidentity', 'humanoidrobots',
    'datacenters', 'ssltls', 'passkeys', 'wifi7', 'webgpu'];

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
    else if (_TOPIC_SLUGS.indexOf(path.slice(1)) !== -1) path = '/techtopics';
    document.querySelectorAll('.dih-header, #dihDrawer').forEach(function (scope) {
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
    /* Tech Products lives under the Shop section and has no top-level item. */
    if (path === '/techproducts') {
      var shopNav = document.querySelector('.dih-nav a[href="/shop"]');
      if (shopNav) shopNav.classList.add('is-active');
    }
  }

  /* --------------------------------------------------------- reveal anims */
  function initReveal() {
    if (reduced || !('IntersectionObserver' in window)) return;
    var selectors = [
      'main > section', '.shell > .section', '.article > header', '.post-header',
      '.dih-explore', '.dih-footer-inner > *', '.folder-card', '.topic-card',
      '.service-card', '.svc-card', '.product-card', '.tool-card', '.card', '.cab', '.guide-card',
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

  /* A bfcache snapshot can keep an entrance transition mid-flight. On restore,
     settle anything already on screen and cancel the page-enter animation so no
     section is left faded out or nudged off its grid. */
  function settleRestoredPage(event) {
    if (!event.persisted) return;
    document.querySelectorAll('main, .shell').forEach(function (el) { el.style.animation = 'none'; });
    document.querySelectorAll('.dih-anim, .home-content > .zoom').forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-in');
    });
  }
  window.addEventListener('pageshow', settleRestoredPage);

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
    var show = function () { btn.classList.toggle('show', window.scrollY > 400); };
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
    if (/^\/(privacy-policy|subscribe|shop|digi)/.test(location.pathname)) return;
    var onboarding = document.getElementById('onboarding');
    if (onboarding && !onboarding.classList.contains('hidden')) return;
    var last = parseInt(store(KEY) || '0', 10);
    if (last && Date.now() - last < 1000 * 60 * 60 * 24 * 3) return;

    var items = [
      {
        img: '/assets/shop/pulse.jpg',
        kicker: 'Shop · new paid downloads',
        title: 'New downloadable paid software',
        text: 'TradePattern for traders and Paw & Path for walk planners are now in the Digital Infohub shop on Gumroad.',
        href: '/shop',
        cta: 'See the new downloads'
      },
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
    /* The new shop item runs on half the pulses while the launch is fresh;
       the rest keep rotating the existing picks. */
    var item = Math.random() < 0.5
      ? items[0]
      : items[1 + Math.floor(Math.random() * (items.length - 1))];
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
    var retry = null;
    function show() {
      /* digi.js marks every page with body.digi-on because its corner guide is
         available everywhere, so check for an open Digi layer instead of that
         class; otherwise the card could never appear. */
      if (dismissed || el.classList.contains('show')) return;
      if (document.querySelector('#digiOverlay.is-open, #digiBubble.is-open, .dih-ask-overlay.is-open')) {
        /* The timer is one-shot and the scroll trigger may not fire again, so
           try again shortly instead of losing this visit's card. */
        if (!retry) retry = setTimeout(function () { retry = null; show(); }, 12000);
        return;
      }
      el.classList.add('show');
    }
    function close() {
      if (dismissed) return;
      dismissed = true;
      if (retry) { clearTimeout(retry); retry = null; }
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
    /* The launcher is built at runtime, after the homepage has already painted
       itself, so it picks its words from the active language here rather than
       waiting for a repaint it would miss. */
    var askLang = 'en';
    /* Only the page that really translates speaks another language here; an
       English page keeps its English launcher even if the visitor chose
       Japanese for the hub home. */
    if (window.DIH_LANG_SCOPE === 'full') {
      try {
        var askQ = new URLSearchParams(location.search).get('lang');
        var askSaved = localStorage.getItem('dih_lang');
        var pick = (askQ || askSaved || 'en').slice(0, 2);
        if (['en', 'ja', 'zh', 'de', 'ko'].indexOf(pick) > -1) askLang = pick;
      } catch (e) {}
    }
    var ASK = {
      en: {
        key: 'Ask', pill: 'Ask Digi <b>anything</b>', close: 'Close Ask Digi', title: 'Ask Digi <span>anything.</span>',
        sub: 'Tech news, markets, development, design, everyday questions — <b>and so much more.</b> Digi answers clearly, then shows you the best of Digital Infohub.',
        ph: 'e.g. Explain AI agents, or how are the markets doing?', aria: 'Ask Digi a question',
        submit: 'Ask <span aria-hidden="true">→</span>',
        chips: ['📰 Tech news', '📈 Markets', '⚛️ Explain quantum', '💻 Pick a laptop'],
        note: 'Free · no signup · live AI with a built-in backup'
      },
      zh: {
        key: '提问', pill: '问 Digi <b>任何问题</b>', close: '关闭 Ask Digi', title: '问 Digi <span>任何问题。</span>',
        sub: '科技新闻、行情、开发、设计、日常问题——<b>还有更多。</b> Digi 会清楚地回答，然后带你看枢纽里最合适的内容。',
        ph: '例如：解释 AI 智能体，或者现在行情怎么样？', aria: '向 Digi 提问',
        submit: '提问 <span aria-hidden="true">→</span>',
        chips: ['📰 科技新闻', '📈 行情', '⚛️ 解释量子', '💻 选笔记本'],
        note: '免费 · 无需注册 · 实时 AI，内置备用'
      },
      ja: {
        key: '聞く', pill: 'Digi に<b>何でも聞く</b>', close: 'Ask Digi を閉じる', title: 'Digi に<span>何でも。</span>',
        sub: '技術ニュース、相場、開発、デザイン、日常の疑問 — <b>それ以上も。</b> Digi が明快に答え、ハブの最適なページへ案内します。',
        ph: '例: AIエージェントとは？ 相場は今どうなっている？', aria: 'Digi に質問する',
        submit: '質問 <span aria-hidden="true">→</span>',
        chips: ['📰 技術ニュース', '📈 相場', '⚛️ 量子をやさしく', '💻 ノートPC選び'],
        note: '無料 · 登録不要 · ライブAIと予備の回答'
      },
      de: {
        key: 'Fragen', pill: 'Frag Digi <b>alles</b>', close: 'Ask Digi schließen', title: 'Frag Digi <span>alles.</span>',
        sub: 'Tech-News, Märkte, Entwicklung, Design, Alltagsfragen — <b>und mehr.</b> Digi antwortet klar und zeigt dir die passenden Seiten im Hub.',
        ph: 'z. B. AI-Agenten erklären oder wie stehen die Märkte?', aria: 'Digi eine Frage stellen',
        submit: 'Fragen <span aria-hidden="true">→</span>',
        chips: ['📰 Tech-News', '📈 Märkte', '⚛️ Quanten einfach', '💻 Laptop wählen'],
        note: 'Kostenlos · keine Anmeldung · Live-KI mit Backup'
      },
      ko: {
        key: '질문', pill: 'Digi에게 <b>무엇이든</b>', close: 'Ask Digi 닫기', title: 'Digi에게 <span>무엇이든.</span>',
        sub: '기술 뉴스, 시세, 개발, 디자인, 일상 질문 — <b>그리고 더 많은 것.</b> Digi가 명확하게 답하고 허브의 알맞은 페이지로 안내합니다.',
        ph: '예: AI 에이전트를 설명해 줘, 지금 시세는 어때?', aria: 'Digi에게 질문하기',
        submit: '질문 <span aria-hidden="true">→</span>',
        chips: ['📰 기술 뉴스', '📈 시세', '⚛️ 양자 쉽게', '💻 노트북 고르기'],
        note: '무료 · 가입 없음 · 실시간 AI와 예비 답변'
      }
    };
    var A = ASK[askLang] || ASK.en;

    function askLangNow() {
      if (window.DIH_LANG_SCOPE !== 'full') return 'en';
      var code = (document.documentElement.getAttribute('data-lang') || 'en').slice(0, 2);
      return ASK[code] ? code : 'en';
    }

    /* A language switch after load must reach the launcher too: it is built
       once, so it repaints itself from the same table. */
    function applyAskLang() {
      var B = ASK[askLangNow()] || ASK.en;
      var set = function (sel, html) { var el = document.querySelector(sel); if (el) el.innerHTML = html; };
      var attr = function (sel, name, value) { var el = document.querySelector(sel); if (el) el.setAttribute(name, value); };
      set('.dih-ask-label', B.pill);
      set('.dih-ask-key', B.key);
      set('#dihAskTitle', B.title);
      set('.dih-ask-sub', B.sub);
      set('.dih-ask-submit', B.submit);
      set('.dih-ask-note', B.note);
      attr('#dihAskClose', 'aria-label', B.close);
      var input = document.getElementById('dihAskInput');
      if (input) { input.placeholder = B.ph; input.setAttribute('aria-label', B.aria); }
      document.querySelectorAll('.dih-ask-chips button').forEach(function (btn, i) {
        if (B.chips[i]) btn.textContent = B.chips[i];
      });
    }
    document.addEventListener('dih:langchange', applyAskLang);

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
        '<span class="dih-ask-label">' + A.pill + '</span>' +
        '<span class="dih-ask-key" aria-hidden="true">' + A.key + '</span>' +
      '</button>';
    /* v3: the 52px corner launcher is the only way into Digi. The old
       bottom-centre pill is not added at all, so the two controls can never
       overlap each other or a page control. */
    if (document.querySelector('.digi-corner')) return;

    var overlay = document.createElement('div');
    overlay.className = 'dih-ask-overlay';
    overlay.id = 'dihAskOverlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML =
      '<div class="dih-ask-modal" role="dialog" aria-modal="true" aria-labelledby="dihAskTitle">' +
        '<button type="button" class="dih-ask-close" id="dihAskClose" aria-label="' + A.close + '">✕</button>' +
        '<div class="dih-ask-art" aria-hidden="true">' +
          '<img src="/assets/digi.png" alt="" width="92" height="112" decoding="async">' +
        '</div>' +
        '<span class="dih-ask-kicker"><span class="dih-ask-pip"></span> DIGI · AI GUIDE</span>' +
        '<h2 id="dihAskTitle">' + A.title + '</h2>' +
        '<p class="dih-ask-sub">' + A.sub + '</p>' +
        '<form class="dih-ask-form" action="/digi" method="get" id="dihAskForm" role="search">' +
          '<input class="dih-ask-input" id="dihAskInput" name="q" type="search" placeholder="' + A.ph + '" aria-label="' + A.aria + '" autocomplete="off" maxlength="500">' +
          '<button class="dih-ask-submit" type="submit">' + A.submit + '</button>' +
        '</form>' +
        '<div class="dih-ask-chips">' +
          A.chips.map(function (label, i) {
            var q = ['What&#39;s happening in tech today?', 'How are the markets doing right now?', 'Explain quantum computing simply', 'Help me choose a laptop for work and study'][i];
            return '<button type="button" data-ask-q="' + q + '">' + label + '</button>';
          }).join('') +
        '</div>' +
        '<p class="dih-ask-note">' + A.note + '</p>' +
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
  script.src = '/assets/hub.js?v=20270315';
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
  script.src = '/assets/digi.js?v=20270319';
  script.defer = true;
  document.head.appendChild(script);
})();

/* Exploration layer: universal search, saved pages, Your hub and related
   picks. Kept separate so a failure there cannot break the page chrome. */
(function () {
  if (window.__dihExploreLoaded) return;
  var script = document.createElement('script');
  script.src = '/assets/explore.js?v=20270315';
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
     scoring listen to. Five priority languages are offered: English, Japanese,
     Simplified Chinese, German and Korean. Every other market is served by
     English, and a missing key falls back to English instead of a raw key. */
  var LANG_KEY = 'dih_lang';
  var docEl = document.documentElement;
  var LANGS = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'ja', label: '日本語', short: 'JA' },
    { code: 'zh', label: '简体中文', short: 'ZH' },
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
        title: 'Digital Infohub — 無料のブラウザツールとやさしい技術ガイド',
        desc: '請求書・PDF・写真・音声・単位変換をタブの中で。無料ツール60以上、やさしいガイド35本以上、ゲーム13本、WebXR空間5つ、ライブ相場とコミュニティ。ダウンロードもアカウントも不要です。'
      },
      zh: {
        title: 'Digital Infohub — 免费浏览器工具、易懂技术指南',
        desc: '发票、PDF、照片整理、音频、笔记和旅行预算，都在当前标签页里完成：60+ 个免费浏览器工具、35+ 篇通俗技术指南、13 个小游戏、5 个 WebXR 空间，还有实时行情与社区。无需下载、无需账户、没有付费墙。'
      },
      de: {
        title: 'Digital Infohub — kostenlose Browser-Tools und verständliche Tech-Guides',
        desc: 'Rechnungen, PDFs, Fotos, Audio und Einheiten direkt im Tab: 60+ kostenlose Tools, 35+ verständliche Guides, 13 Spiele, 5 WebXR-Räume, Live-Märkte und Community. Ohne Download, ohne Konto.'
      },
      ko: {
        title: 'Digital Infohub — 무료 브라우저 도구와 쉬운 기술 가이드',
        desc: '청구서·PDF·사진·오디오·단위 변환을 탭 안에서. 무료 도구 60개 이상, 쉬운 가이드 35편 이상, 게임 13개, WebXR 공간 5곳, 실시간 시세와 커뮤니티. 다운로드도 계정도 없습니다.'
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
    if (nav.indexOf('zh') === 0) return 'zh';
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
    var locale = { en: 'en_US', ja: 'ja_JP', zh: 'zh_CN', de: 'de_DE', ko: 'ko_KR' }[code] || 'en_US';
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
    if (!LANG_PAGE) {
      /* Keep ?lang= in step so a shared English-page link opens in the same
         chrome language; chrome-lang reads the query before localStorage. */
      try {
        var url = new URL(location.href);
        if (code === 'en') url.searchParams.delete('lang');
        else url.searchParams.set('lang', code);
        history.replaceState(null, '', url.pathname + (url.search || '') + url.hash);
      } catch (e) {}
      ensureChrome(code);
      /* The article body repaints through `dih:langchange`, but the header
         control is ours: without this the old language stayed highlighted. */
      markLang(code);
      document.dispatchEvent(new CustomEvent('dih:langchange', { detail: { lang: code } }));
      return;
    }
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

  /* English-authored pages keep their content language, but the reader still
     gets the language control and translated navigation/footer. */
  function ensureChrome(code) {
    if (document.querySelector('script[data-dih-chrome-src]')) {
      if (code !== 'en') document.dispatchEvent(new CustomEvent('dih:langchange', { detail: { lang: code } }));
      return;
    }
    if (code === 'en') return;
    var tag = document.createElement('script');
    tag.src = '/assets/chrome-lang.js?v=20270152';
    tag.defer = true;
    tag.setAttribute('data-dih-chrome-src', '');
    tag.onload = function () {
      document.dispatchEvent(new CustomEvent('dih:langchange', { detail: { lang: code } }));
    };
    document.head.appendChild(tag);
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
    /* Keep the note out of <main>: a full-page game or studio owns that box,
       and a 200px banner inside it crushes the playfield. */
    var anchor = main ? main.parentNode : document.body;
    if (main && main.parentNode) main.parentNode.insertBefore(note, main);
    else {
      var header = document.querySelector('.dih-header') || document.body.firstElementChild;
      if (header && header.parentNode) header.parentNode.insertBefore(note, header.nextSibling);
      else if (anchor) anchor.insertBefore(note, anchor.firstChild);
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
    /* ?lang= wins: it is the address of a translation, so a shared link opens
       in the language it names even when this browser has another stored. */
    var chosen = queryLang() || savedLang();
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
      buildLangSwitcher();
      markLang(code);
      settingsLangFallback();
      langNote(code, !!chosen);
      ensureChrome(code);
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
    /* The language was decided once, here. Announce it so the homepage copy, the
       feed, the search box and the Ask launcher all paint the same language on a
       first visit instead of each re-deriving it differently. */
    document.dispatchEvent(new CustomEvent('dih:langchange', { detail: { lang: code } }));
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


  /* Shared experience layer: transitions, Read more, related links and ad
     reservations. One request, every page; the file no-ops where unused. */
  (function loadPlatform() {
    if (window.__dihPlatform || document.querySelector('script[data-dih-platform]')) return;
    var tag = document.createElement('script');
    tag.src = '/assets/platform.js?v=20270312';
    tag.defer = true;
    tag.setAttribute('data-dih-platform', '');
    document.head.appendChild(tag);
  })();
  /* Contextual Digi and the FAQ reveal are only needed on reading, tool and
     FAQ pages. Load them there rather than shipping the code everywhere. */
  (function loadPageExtras() {
    var needsDigi = document.querySelector('article') || document.body.getAttribute('data-page') === 'tool' || /^\/software\//.test(location.pathname);
    var needsFaq = document.querySelector('details.faq-item');
    if (!needsDigi && !needsFaq) return;
    if (document.getElementById('dihPageExtras')) return;
    var tag = document.createElement('script');
    tag.id = 'dihPageExtras';
    tag.src = '/assets/page-extras.js?v=20270141';
    tag.defer = true;
    document.head.appendChild(tag);
  })();

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
