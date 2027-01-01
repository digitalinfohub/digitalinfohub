/* Digital Infohub — homepage copy in the five priority languages.
   English is the default and lives in the HTML. Japanese, Simplified Chinese,
   German and Korean each ship as a small pack (assets/i18n/home-<lang>.js) and
   load only when that language is selected, so the homepage does not download
   four unused dictionaries on first visit.

   The switcher itself lives in the header (assets/site.js, window.DIH_LANG) and
   stores one key for the whole site, `dih_lang`; this file paints the homepage
   from that same choice and repaints whenever `dih:langchange` fires. */
(function () {
  'use strict';

  var KEY = 'dih_lang';
  var html = document.documentElement;
  var PACK_VERSION = '20270331';
  var PACK_PATHS = {
    ja: '/assets/i18n/home-ja.js?v=' + PACK_VERSION,
    zh: '/assets/i18n/home-zh.js?v=' + PACK_VERSION,
    de: '/assets/i18n/home-de.js?v=' + PACK_VERSION,
    ko: '/assets/i18n/home-ko.js?v=' + PACK_VERSION
  };
  var LANGS = ['en', 'ja', 'zh', 'de', 'ko'];
  var LANG_ATTR = { en: 'en', ja: 'ja', zh: 'zh', de: 'de', ko: 'ko' };
  /* Keys are CSS selectors. A string fills the first match; an array fills the
     matches in document order. Values are HTML so inline <b>/<em>/<span> keep
     their styling. Kept in the same order as the Japanese pack. */
  var SELECTORS = ["#homeWorld .dih-eyebrow","#homeWorldTitle","#homeWorld .dih-section-head p","#homeWorld .home-live-links a:first-child","#homeWorld .home-live-links a:last-child","#homeBlog .dih-eyebrow","#homeBlogTitle","#homeBlog .dih-section-head p","#homeBlog .home-live-links a","#homeSocial .dih-eyebrow","#socialTitle","#homeSocial .dih-section-head p","#homeSocial .home-comm-actions a",".home-stream-foot a",".dih-nav a",".dih-actions .dih-cta",".dih-drawer-grid a",".dih-drawer-sub a",".dih-drawer-cta",".dih-drawer-note",".dih-ticker-label",".dih-ticker-more",".home-jump a","#heroLine1","#homeHero h1 .dih-sr-only","#dynamicBadge","#heroSubText",".hero-stat span","#homeCommunity .dih-eyebrow","#commTitle","#heroCommunity .hero-comm-lead","#heroCommunity a","#homeCommunity .dih-section-head p","#homeCommunity .home-comm-actions a","#homeCommunity .home-comm-head b","#homeCommunity .home-comm-head a","#homeAnswer","#homeBridge .dih-eyebrow","#bridgeTitle",".bridge-lead",".bridge-labels span:first-child",".bridge-labels span:last-child",".bridge-pillar b",".bridge-pillar small",".bridge-phys b",".bridge-phys small",".bridge-digi b",".bridge-digi small",".bridge-quote",".bridge-note",".bridge-actions a","#homeFaq .dih-eyebrow","#faqTitle",".faq-lead",".faq-item summary",".faq-item p","#homeAbout .dih-eyebrow","#aboutTitle","#homeAbout .about-copy p",".about-actions a",".about-do-label",".about-row b",".about-row small","#homePaths .dih-eyebrow","#pathsTitle","#homePaths .chapter-copy > p","#homePaths .dih-view-all","#homePaths figcaption",".path-tag",".path-card h3",".path-card > p",".path-list li b",".path-list li span",".path-actions a",".hub-slide-tag",".hub-slide-copy h2",".hub-slide-copy p",".hub-slide-cta","#homeInterest .dih-eyebrow","#interestTitle","#homeInterest .dih-section-head p","#homeInterest .dih-view-all",".promo-eyebrow","#studioBandTitle","#arcadeBandTitle","#vrBandTitle","#creativeStudio .promo-head p",".arcade .promo-head p",".vr-band .promo-head p",".promo-actions a","#homeExplore .dih-eyebrow","#exploreTitle","#homeExplore .chapter-copy > p","#homeExplore .dih-view-all","#homeExplore figcaption",".hub-tab","#marketPulse .dih-eyebrow","#pulseTitle","#marketPulse .dih-view-all",".pulse-note","#homeNews .dih-eyebrow","#homeNewsTitle","#homeNews .dih-view-all","#homeBriefing .dih-eyebrow","#briefingTitle","#homeBriefing .dih-section-head p","#homeBriefing .dih-view-all","#homeApp .dih-eyebrow","#newsletterTitle","#homeApp > div > p","#pwaInstall","#homeApp .dih-btn-primary",".dih-explore > .dih-eyebrow",".home-more-links a",".dih-footer-brand > p",".dih-footer-brand .dih-pill",".dih-footer-col h3",".dih-footer-col:not(.dih-footer-cta) a",".dih-footer-cta p",".dih-footer-cta .dih-btn",".dih-footer-bottom > span",".dih-footer-bottom nav a",".home-pillar-badge",".home-pillar-label",".home-pillar p",".home-pillar-cta",".home-comm-note","#homeLive .dih-eyebrow","#homeLiveTitle","#homeLive .dih-section-head p","#homeLive .home-live-links a",".home-live-sub","#homeLive .home-brief-more"];
  var COPY = window.DIH_HOME_COPY = window.DIH_HOME_COPY || {};
  var waiting = {};
  var wanted = 'en';

  function normalise(value) {
    return LANGS.indexOf(value) > -1 ? value : 'en';
  }

  function loadPack(lang, done) {
    if (lang === 'en' || COPY[lang]) { if (done) done(); return; }
    if (waiting[lang]) { if (done) waiting[lang].push(done); return; }
    waiting[lang] = done ? [done] : [];
    var script = document.createElement('script');
    script.src = PACK_PATHS[lang];
    script.async = true;
    function finish(ok) {
      var callbacks = waiting[lang] || [];
      delete waiting[lang];
      if (!ok || !COPY[lang]) return; /* keep the authored English, never half a page */
      callbacks.forEach(function (fn) { try { fn(); } catch (e) {} });
    }
    script.onload = function () { finish(true); };
    script.onerror = function () { finish(false); };
    (document.head || document.documentElement).appendChild(script);
  }

  function stored() {
    try {
      /* A shared ?lang= link is a deliberate request for that language; it
         outranks whatever this browser picked last time. */
      var q = new URLSearchParams(location.search).get('lang');
      if (q && LANGS.indexOf(q) > -1) return q;
      var saved = localStorage.getItem(KEY);
      if (saved) return normalise(saved);
      /* One-time migration from the old homepage key. */
      var legacy = localStorage.getItem('dih_home_lang');
      if (legacy) return normalise(legacy);
    } catch (e) {}
    return 'en';
  }

  /* Remember the English markup once, so switching back is exact. */
  function remember() {
    SELECTORS.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!el.hasAttribute('data-dih-en')) el.setAttribute('data-dih-en', el.innerHTML);
      });
    });
  }

  function paint(lang) {
    SELECTORS.forEach(function (sel) {
      var table = COPY[lang] && COPY[lang][sel];
      document.querySelectorAll(sel).forEach(function (el, i) {
        /* Only elements we recorded are ours to change: the site adds extra
           links into the nav, footer and menus at runtime. */
        if (!el.hasAttribute('data-dih-en')) return;
        var value = null;
        if (table != null) {
          if (Array.isArray(table)) value = table[i];
          else if (typeof table === 'object') value = table[el.getAttribute('href')];
          else value = i === 0 ? table : null;
        }
        el.innerHTML = value == null ? el.getAttribute('data-dih-en') : value;
      });
    });
  }

  function markButtons(lang) {
    document.querySelectorAll('[data-dih-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-dih-lang') === lang ? 'true' : 'false');
    });
  }

  function applyNow(lang) {
    if (wanted !== lang) return;
    html.setAttribute('lang', LANG_ATTR[lang]);
    html.setAttribute('data-home-lang', lang);
    paint(lang);
    markButtons(lang);
    if (window.DIH_TYPED && window.DIH_TYPED.setLang) window.DIH_TYPED.setLang(lang);
    window.DIH_HOME_LANG = lang;
  }

  function apply(lang) {
    lang = normalise(lang);
    wanted = lang;
    if (lang !== 'en' && !COPY[lang]) {
      loadPack(lang, function () { if (wanted === lang) applyNow(lang); });
      return;
    }
    applyNow(lang);
  }

  function choose(lang) {
    lang = normalise(lang);
    /* Let the header switcher persist and broadcast; it repaints us through
       `dih:langchange`, so choosing a language in one place changes both. */
    if (window.DIH_LANG && window.DIH_LANG.set && window.DIH_LANG.lang() !== lang) {
      window.DIH_LANG.set(lang);
      return;
    }
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply(lang);
  }

  var remembered = false;

  function init() {
    if (!document.querySelector('#homeHero, #homeBridge, #homeFaq')) return;
    remember();
    remembered = true;
    apply(stored());
  }

  document.addEventListener('dih:langchange', function (e) {
    var lang = normalise(e && e.detail && e.detail.lang);
    if (!remembered) remember();
    remembered = true;
    apply(lang);
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.DIH_HOME_SET_LANG = choose;
  window.DIH_HOME_LANG = stored();
})();
