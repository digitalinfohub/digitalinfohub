/* Digital Infohub — translated chrome for English-authored pages.
 *
 * The homepage, settings and the three translated post families have full
 * translations. Everything else is written in English, but the parts that
 * surround the article — primary navigation, drawer, footer and the subscribe
 * call to action — should still follow the reader's language. This file does
 * exactly that and marks each translated node with lang="…" so screen readers
 * switch pronunciation correctly. It never pretends the article is translated.
 */
(function () {
  'use strict';
  if (window.__dihChrome) return;
  window.__dihChrome = true;

  var T = {
    ja: {
      'News': 'ニュース', 'World & Tech News': '世界とテックのニュース', 'Live world & tech news': '世界とテックの最新ニュース',
      'Home': 'ホーム', 'Blog': 'ブログ', 'Tech Topics': '技術ガイド', 'Software': 'ソフトウェア',
      'Games': 'ゲーム', 'VR': 'VR', 'Markets': '相場', 'More': 'もっと見る', 'Digi': 'Digi',
      'Tech Products': '製品ガイド', 'Community chat': 'コミュニティチャット', 'Share a post': '投稿する',
      'Tech News': '技術ニュース', 'Tech Quiz': '技術クイズ', 'Tools': 'ツール', 'VR hub': 'VRハブ',
      'VR games': 'VRゲーム', 'VR experiences': 'VR体験', 'Services': 'サービス', 'Terminal mode': 'ターミナル',
      'Most opened pages': 'よく開くページ', 'Contact': 'お問い合わせ', 'Subscribe': '購読',
      'Explore': '探索', 'Company': '会社', 'Stay ahead': '最新情報', 'Subscribe free': '無料で購読',
      'All guides': 'すべてのガイド', 'All tools': 'すべてのツール', 'Read guide': 'ガイドを読む',
      'Open tool': 'ツールを開く', 'Updated daily': '毎日更新', 'Independent technology publication': '独立系テクノロジー媒体',
      'This page is published in English. Navigation and chrome follow your language.': 'このページは英語で書かれています。ナビゲーションと周辺UIは選択した言語で表示されます。'
    },
    zh: {
      'News': '新闻', 'World & Tech News': '世界与科技新闻', 'Live world & tech news': '世界与科技最新新闻',
      'Home': '首页', 'Blog': '博客', 'Tech Topics': '技术指南', 'Software': '软件',
      'Games': '游戏', 'VR': 'VR', 'Markets': '行情', 'More': '更多', 'Digi': 'Digi',
      'Tech Products': '产品指南', 'Community chat': '社区聊天', 'Share a post': '发布帖子',
      'Tech News': '科技新闻', 'Tech Quiz': '科技问答', 'Tools': '工具', 'VR hub': 'VR 中心',
      'VR games': 'VR 游戏', 'VR experiences': 'VR 体验', 'Services': '服务', 'Terminal mode': '终端模式',
      'Most opened pages': '最常打开的页面', 'Contact': '联系', 'Subscribe': '订阅',
      'Explore': '探索', 'Company': '关于', 'Stay ahead': '保持领先', 'Subscribe free': '免费订阅',
      'All guides': '全部指南', 'All tools': '全部工具', 'Read guide': '阅读指南',
      'Open tool': '打开工具', 'Updated daily': '每日更新', 'Independent technology publication': '独立科技媒体',
      'This page is published in English. Navigation and chrome follow your language.': '本页以英文撰写，导航与界面文字会使用你选择的语言。'
    },
    de: {
      'News': 'News', 'World & Tech News': 'Welt & Tech', 'Live world & tech news': 'Welt- und Tech-News',
      'Home': 'Start', 'Blog': 'Blog', 'Tech Topics': 'Tech-Guides', 'Software': 'Software',
      'Games': 'Spiele', 'VR': 'VR', 'Markets': 'Märkte', 'More': 'Mehr', 'Digi': 'Digi',
      'Tech Products': 'Produktguides', 'Community chat': 'Community-Chat', 'Share a post': 'Beitrag teilen',
      'Tech News': 'Tech-News', 'Tech Quiz': 'Tech-Quiz', 'Tools': 'Werkzeuge', 'VR hub': 'VR-Hub',
      'VR games': 'VR-Spiele', 'VR experiences': 'VR-Erlebnisse', 'Services': 'Leistungen', 'Terminal mode': 'Terminal',
      'Most opened pages': 'Meistgeöffnete Seiten', 'Contact': 'Kontakt', 'Subscribe': 'Abonnieren',
      'Explore': 'Entdecken', 'Company': 'Über uns', 'Stay ahead': 'Voraus bleiben', 'Subscribe free': 'Kostenlos abonnieren',
      'All guides': 'Alle Guides', 'All tools': 'Alle Tools', 'Read guide': 'Guide lesen',
      'Open tool': 'Tool öffnen', 'Updated daily': 'Täglich aktualisiert', 'Independent technology publication': 'Unabhängige Tech-Publikation',
      'This page is published in English. Navigation and chrome follow your language.': 'Diese Seite ist auf Englisch. Navigation und Rahmen folgen deiner Sprache.'
    },
    ko: {
      'News': '뉴스', 'World & Tech News': '세계 & 기술 뉴스', 'Live world & tech news': '세계·기술 최신 뉴스',
      'Home': '홈', 'Blog': '블로그', 'Tech Topics': '기술 가이드', 'Software': '소프트웨어',
      'Games': '게임', 'VR': 'VR', 'Markets': '시세', 'More': '더 보기', 'Digi': 'Digi',
      'Tech Products': '제품 가이드', 'Community chat': '커뮤니티 채팅', 'Share a post': '글 올리기',
      'Tech News': '기술 뉴스', 'Tech Quiz': '기술 퀴즈', 'Tools': '도구', 'VR hub': 'VR 허브',
      'VR games': 'VR 게임', 'VR experiences': 'VR 체험', 'Services': '서비스', 'Terminal mode': '터미널',
      'Most opened pages': '자주 연 페이지', 'Contact': '문의', 'Subscribe': '구독',
      'Explore': '둘러보기', 'Company': '회사', 'Stay ahead': '앞서 가기', 'Subscribe free': '무료 구독',
      'All guides': '모든 가이드', 'All tools': '모든 도구', 'Read guide': '가이드 읽기',
      'Open tool': '도구 열기', 'Updated daily': '매일 업데이트', 'Independent technology publication': '독립 기술 매체',
      'This page is published in English. Navigation and chrome follow your language.': '이 페이지는 영어로 작성되었습니다. 내비게이션과 주변 UI는 선택한 언어로 표시됩니다.'
    }
  };

  var LABELS = {
    ja: { menu: 'サイトメニュー', lang: '言語' },
    zh: { menu: '站点菜单', lang: '语言' },
    de: { menu: 'Seitenmenü', lang: 'Sprache' },
    ko: { menu: '사이트 메뉴', lang: '언어' }
  };

  function code() {
    try {
      /* site.js is the single owner of the language: query, stored choice and
         browser preference already reconciled there. Read that first so the
         chrome follows the same language as the article on a first visit. */
      if (window.DIH_LANG && typeof window.DIH_LANG.lang === 'function') {
        var live = window.DIH_LANG.lang();
        if (T[live]) return live;
      }
      var q = new URLSearchParams(location.search).get('lang');
      var s = localStorage.getItem('dih_lang');
      var pick = (q || s || 'en').slice(0, 2);
      return T[pick] ? pick : 'en';
    } catch (e) { return 'en'; }
  }

  function setLangAttr(node, lang) {
    if (lang === 'en') node.removeAttribute('lang');
    else node.setAttribute('lang', lang);
  }

  function translate() {
    var lang = code();
    var dict = T[lang] || {};
    var nodes = document.querySelectorAll('.dih-nav a, .dih-drawer-grid a, .dih-drawer-sub a, .dih-footer a, .dih-footer h3, .dih-footer p, .dih-footer-bottom span, .dih-cta, .dih-drawer-cta');
    Array.prototype.forEach.call(nodes, function (node) {
      if (node.hasAttribute('data-dih-original')) {
        node.textContent = node.getAttribute('data-dih-original');
      } else {
        node.setAttribute('data-dih-original', String(node.textContent || '').trim());
      }
      var original = node.getAttribute('data-dih-original');
      /* Footer links carry counts and arrows; match the leading label only. */
      var key = original.replace(/\s*→\s*$/, '').replace(/^[^\w]+/, '').trim();
      var hit = dict[key];
      if (!hit && /^All \d+/.test(key)) hit = /guide/i.test(key) ? dict['All guides'] : dict['All tools'];
      if (hit) {
        node.textContent = hit + (/→\s*$/.test(original) ? ' →' : '');
        setLangAttr(node, lang);
      }
    });

    if (lang === 'en') {
      document.documentElement.removeAttribute('data-dih-chrome');
      var note = document.getElementById('dih-lang-note');
      if (note) note.remove();
      return;
    }

    var burger = document.querySelector('.dih-burger');
    if (burger && LABELS[lang]) burger.setAttribute('aria-label', LABELS[lang].menu);
    var langToggle = document.querySelector('[data-dih-lang-toggle]');
    if (langToggle && LABELS[lang]) langToggle.setAttribute('aria-label', LABELS[lang].lang);

    var note = document.getElementById('dih-lang-note');
    if (note && lang !== 'en') {
      var span = note.querySelector('span');
      if (span) {
        span.textContent = dict['This page is published in English. Navigation and chrome follow your language.'] + ' ';
        var a = document.createElement('a');
        a.href = '/?lang=' + lang;
        a.hreflang = lang;
        a.lang = lang;
        a.textContent = lang === 'ja' ? 'ハブのホームを開く →' : lang === 'zh' ? '打开枢纽首页 →' : lang === 'de' ? 'Hub-Startseite öffnen →' : '허브 홈 열기 →';
        span.appendChild(a);
      }
    }
    document.documentElement.setAttribute('data-dih-chrome', lang);
  }

  function boot() {
    if (document.documentElement.getAttribute('data-dih-chrome')) return;
    translate();
    document.addEventListener('dih:langchange', translate);
    var toggle = document.querySelector('[data-dih-lang-toggle]');
    if (toggle) toggle.addEventListener('click', function () { setTimeout(translate, 40); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
