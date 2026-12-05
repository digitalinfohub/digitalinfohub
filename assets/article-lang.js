/* Digital Infohub — article-body translation for every guide.
   The translated strings are built once (scripts/build_article_i18n.py) and
   shipped one page at a time as assets/i18n/<lang>/<slug>.js. This file swaps
   text nodes inside <article class="article"> so links, headings and inline
   markup keep their shape; English is always restored from the original node
   values. */
(function () {
  'use strict';

  var LANGS = { ja: '日本語', zh: '简体中文', de: 'Deutsch', ko: '한국어' };
  var UI = {
    ja: { 'Discover more': 'もっと見る' },
    zh: { 'Discover more': '发现更多' },
    de: { 'Discover more': 'Mehr entdecken' },
    ko: { 'Discover more': '더 보기' }
  };
  var article = document.querySelector('article.article');
  if (!article) return;
  var slug = location.pathname.replace(/^\/+|\/+$/g, '');
  if (!/^[a-z0-9-]+$/i.test(slug)) return;
  var originals = new WeakMap();
  var applied = null;
  var note = null;
  var cache = {};
  var CHUNK_VERSION = '20270151';
  var BRAND_WORDS = [/디지털\s*인포허브\s*\(Digital Infohub\)/gi, /デジタル情報ハブ/g, /数字信息中心/g, /Digitaler Infohub/gi, /디지털\s*인포허브/gi];
  function brand(value) {
    return BRAND_WORDS.reduce(function (text, pattern) {
      return text.replace(pattern, 'Digital Infohub');
    }, String(value == null ? '' : value));
  }
  var meta = document.querySelector('meta[name="description"]');
  var originalTitle = document.title;
  var originalDescription = meta ? meta.getAttribute('content') : '';
  var canonical = document.querySelector('link[rel="canonical"]');
  var ogUrl = document.querySelector('meta[property="og:url"]');
  var ogLocale = document.querySelector('meta[property="og:locale"]');
  var canonicalHref = canonical ? canonical.getAttribute('href') : '';
  var ogUrlValue = ogUrl ? ogUrl.getAttribute('content') : '';
  var ogLocaleValue = ogLocale ? ogLocale.getAttribute('content') : '';
  var ldScripts = Array.prototype.slice.call(document.querySelectorAll('script[type="application/ld+json"]')).map(function (script) {
    return { script: script, text: script.textContent };
  });
  var LOCALES = { ja: 'ja_JP', zh: 'zh_CN', de: 'de_DE', ko: 'ko_KR', en: 'en_US' };
  var shareMeta = ['og:title', 'og:description', 'twitter:title', 'twitter:description']
    .map(function (property) {
      var node = document.querySelector('meta[property="' + property + '"],meta[name="' + property + '"]');
      return node ? { node: node, value: node.getAttribute('content') } : null;
    }).filter(Boolean);

  function current() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q === 'en') return 'en';
      if (q && LANGS[q]) return q;
      if (window.DIH_LANG && typeof window.DIH_LANG.lang === 'function') {
        var live = window.DIH_LANG.lang();
        if (live && LANGS[live]) return live;
      }
      var stored = localStorage.getItem('dih_lang');
      if (stored && LANGS[stored]) return stored;
    } catch (e) {}
    return 'en';
  }

  function walk(apply) {
    var walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentElement;
        if (!parent || parent.closest('script,style,code,pre,svg,textarea,kbd,samp,[data-no-translate]')) {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue.trim().length > 2 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var node;
    while ((node = walker.nextNode())) apply(node);
  }

  function restore() {
    walk(function (node) {
      if (originals.has(node)) node.nodeValue = originals.get(node);
    });
    if (note && note.parentNode) note.parentNode.removeChild(note);
    note = null;
    applied = null;
    document.title = originalTitle;
    if (meta) meta.setAttribute('content', originalDescription);
    shareMeta.forEach(function (item) { item.node.setAttribute('content', item.value); });
    if (canonical && canonicalHref) canonical.setAttribute('href', canonicalHref);
    if (ogUrl && ogUrlValue) ogUrl.setAttribute('content', ogUrlValue);
    if (ogLocale && ogLocaleValue) ogLocale.setAttribute('content', ogLocaleValue);
    ldScripts.forEach(function (item) { item.script.textContent = item.text; });
    document.body.classList.remove('dih-article-translated');
    document.documentElement.setAttribute('lang', 'en');
  }

  function addNote(lang) {
    if (note) return;
    note = document.createElement('p');
    note.className = 'dih-article-translation-note';
    note.setAttribute('data-no-translate', '');
    note.innerHTML = 'Machine translation · ' + (LANGS[lang] || lang) +
      ' · <a href="' + location.pathname + '?lang=en">Read the original in English</a>';
    article.insertBefore(note, article.firstChild);
  }

  function apply(data, lang) {
    if (!data || !data.texts) return;
    var map = data.texts;
    walk(function (node) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var raw = node.nodeValue;
      var key = raw.trim();
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        var value = map[key];
        /* An empty translation must never delete a sentence. Keep the
           English node until the bundle carries real text. */
        if (value == null || !String(value).trim()) return;
        node.nodeValue = brand(raw.replace(key, value));
      } else if (UI[lang] && UI[lang][key]) {
        node.nodeValue = UI[lang][key];
      }
    });
    if (data.title && String(data.title).trim()) {
      document.title = brand(data.title);
      shareMeta.forEach(function (item) {
        if (/title/.test(item.node.getAttribute('property') || item.node.getAttribute('name') || '')) item.node.setAttribute('content', brand(data.title));
      });
    }
    if (meta && data.description) {
      meta.setAttribute('content', brand(data.description));
      shareMeta.forEach(function (item) {
        if (/description/.test(item.node.getAttribute('property') || item.node.getAttribute('name') || '')) item.node.setAttribute('content', brand(data.description));
      });
    }
    if (canonical) {
      var translatedUrl = location.origin + location.pathname + '?lang=' + lang;
      canonical.setAttribute('href', translatedUrl);
      if (ogUrl) ogUrl.setAttribute('content', translatedUrl);
    }
    if (ogLocale) ogLocale.setAttribute('content', LOCALES[lang] || 'en_US');
    ldScripts.forEach(function (item) {
      try {
        var dataLd = JSON.parse(item.text);
        if (dataLd && dataLd['@type'] === 'TechArticle') {
          dataLd.inLanguage = lang;
          if (data.title) dataLd.headline = brand(data.title);
          if (data.description) dataLd.description = brand(data.description);
          item.script.textContent = JSON.stringify(dataLd);
        }
      } catch (e) {}
    });
    document.body.classList.add('dih-article-translated');
    document.documentElement.setAttribute('lang', lang);
    /* A browser-preference translation is still a translation: put its
       language in the address so the canonical, hreflang and a shared link
       all describe the same page. */
    if (history.replaceState) {
      try {
        var live = new URL(location.href);
        if (live.searchParams.get('lang') !== lang) {
          live.searchParams.set('lang', lang);
          history.replaceState(null, '', live.pathname + live.search + live.hash);
        }
      } catch (e) {}
    }
    var siteNote = document.getElementById('dih-lang-note');
    if (siteNote) siteNote.remove();
    addNote(lang);
    applied = lang;
  }

  /* Each guide ships its own small bundle, so a page downloads its own strings
     instead of every guide in the language. */
  function pageData(lang) {
    if (cache[lang]) return cache[lang];
    var bucket = window.DIH_I18N_PAGES && window.DIH_I18N_PAGES[lang];
    return (bucket && bucket[slug]) || null;
  }

  function usePage(lang) {
    var data = pageData(lang);
    if (!data) return false;
    cache[lang] = data;
    if (current() === lang) apply(data, lang);
    return true;
  }

  function load(lang, attempt) {
    if (lang === 'en') { restore(); return; }
    if (applied === lang) return;
    restore();
    var ready = pageData(lang);
    if (ready) { apply(ready, lang); return; }
    attempt = attempt || 0;
    var old = document.getElementById('dih-i18n-page');
    if (old) old.parentNode.removeChild(old);
    var script = document.createElement('script');
    script.id = 'dih-i18n-page';
    script.src = '/assets/i18n/' + lang + '/' + slug + '.js?v=' + CHUNK_VERSION;
    script.onload = function () {
      if (!usePage(lang) && attempt < 1) setTimeout(function () { load(lang, attempt + 1); }, 600);
    };
    script.onerror = function () {
      if (attempt < 1) setTimeout(function () { load(lang, attempt + 1); }, 900);
      /* otherwise English remains, never a half-translated page */
    };
    document.head.appendChild(script);
  }

  function sync() { load(current()); }
  document.addEventListener('dih:langchange', function (event) {
    var lang = event && event.detail && event.detail.lang;
    if (lang) load(LANGS[lang] ? lang : 'en');
    else sync();
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();
  setTimeout(sync, 900);
  window.__dihArticleLang = { load: load, current: current, sync: sync };
})();
