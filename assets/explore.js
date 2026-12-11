/* Digital Infohub — exploration layer.
   Universal search (Ctrl/Cmd+K), saved pages, a private "Your hub" panel with
   exploration progress, and related picks on articles and guides. Everything
   is stored on the device; nothing is sent anywhere. */
(function () {
  'use strict';
  if (window.__dihExploreLoaded) return;
  window.__dihExploreLoaded = true;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SAVE_KEY = 'dih::saved';
  var VISIT_KEY = 'dih::explore';
  var SEARCH_KEY = 'dih::searchlog';
  var catalog = [];
  var index = {};

  /* ------------------------------------------------------------- helpers */
  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function put(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function readJSON(key, fallback) {
    try {
      var v = JSON.parse(get(key) || '');
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  }
  function writeJSON(key, value) { put(key, JSON.stringify(value)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function reEsc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function norm(path) {
    var p = String(path || location.pathname).split('?')[0].split('#')[0];
    p = p.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }
  function here() { return norm(location.pathname); }
  function toast(msg) { if (typeof window.dihToast === 'function') window.dihToast(msg); }
  function ping(name) { if (window.DIH && window.DIH.sfx) window.DIH.sfx.play(name || 'open'); }

  function titleFor(path) {
    var row = index[path];
    if (row && row.title) return String(row.title).split(' | ')[0].trim();
    if (path === here()) return String(document.title || '').split(' | ')[0].trim() || 'Digital Infohub';
    return path;
  }

  function catOf(path) {
    var row = index[path];
    if (row && row.cat) return row.cat;
    if (/^\/post\//.test(path)) return 'blog';
    if (/^\/software\//.test(path) || /^\/tool-/.test(path)) return 'app';
    if (/^\/games\//.test(path) || /^\/vrgames\//.test(path)) return 'game';
    if (path === '/coincompass' || path === '/software/marketlens') return 'markets';
    return 'page';
  }

  var CAT_META = {
    guide: { label: 'Guides', icon: '🧠', short: 'Guide' },
    app: { label: 'Software & tools', icon: '🛠️', short: 'Tool' },
    game: { label: 'Games', icon: '🎮', short: 'Game' },
    blog: { label: 'Articles', icon: '📝', short: 'Article' },
    markets: { label: 'Markets', icon: '📈', short: 'Markets' },
    software: { label: 'Software & tools', icon: '🛠️', short: 'Software' },
    games: { label: 'Games', icon: '🎮', short: 'Games' },
    japanese: { label: '日本語', icon: '🇯🇵', short: '日本語' },
    news: { label: 'News', icon: '📰', short: 'News' },
    quiz: { label: 'Quiz', icon: '🎯', short: 'Quiz' },
    terminal: { label: 'Terminal', icon: '⌨️', short: 'Terminal' },
    page: { label: 'Explore', icon: '◆', short: 'Page' }
  };
  function catMeta(cat) { return CAT_META[cat] || CAT_META.page; }
  function catLabel(cat) {
    var m = catMeta(cat);
    var map = { guide: 'filterGuides', app: 'filterTools', software: 'filterTools', game: 'filterGames', games: 'filterGames', blog: 'filterArticles', markets: 'catMarkets', news: 'catNews', quiz: 'catQuiz', terminal: 'catTerminal', page: 'catExplore' };
    return map[cat] ? uiT(map[cat], m.label) : m.label;
  }

  /* The homepage ships the full hub dictionary; guide pages only load the
     compact chrome file. This table covers the search panel and the posting
     shortcuts there, using the same wording as hub-lang where they overlap. */
  var SEARCH = {
    en: {
      commLabel: 'Community', commPost: 'Share a post', commChat: 'Open the live chat', commNote: 'Public — no account needed.',
      searchPh: 'Search guides, tools, games and articles…', searchTitle: 'Search Digital Infohub', searchAria: 'Search Digital Infohub',
      filterAll: 'Everything', filterGuides: 'Guides', filterTools: 'Tools', filterGames: 'Games', filterArticles: 'Articles',
      recent: 'Recent searches', saved: 'Saved by you', start: 'Start here', popular: 'Popular right now',
      emptySearch: 'Nothing matched “{q}”.', emptyTry: 'Try a shorter word, a tool name, or ask Digi in plain English.',
      browseGuides: 'Browse 35 guides', browseSoftware: 'Browse software', askThis: 'Ask Digi about this →',
      notFinding: 'Not finding it?', askQ: 'Ask Digi about “{q}”', askDesc: 'An answer in plain English, with links back into the hub.',
      foot: '<kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>↵</kbd> to open · <kbd>Esc</kbd> to close', askDigi: 'Ask Digi instead ✨',
      resultsAria: 'Search results', filtersAria: 'Filter results by type', catMarkets: 'Markets', catNews: 'News', catQuiz: 'Quiz', catTerminal: 'Terminal', catExplore: 'Explore'
    },
    ja: {
      commLabel: 'コミュニティ', commPost: '投稿する', commChat: 'ライブチャットを開く', commNote: '公開・アカウント不要。',
      searchPh: 'ガイド、ツール、ゲーム、記事を検索…', searchTitle: 'Digital Infohub を検索', searchAria: 'Digital Infohub を検索',
      filterAll: 'すべて', filterGuides: 'ガイド', filterTools: 'ツール', filterGames: 'ゲーム', filterArticles: '記事',
      recent: '最近の検索', saved: '保存したページ', start: 'ここから', popular: '人気の検索',
      emptySearch: '「{q}」に一致する結果はありません。', emptyTry: '短い単語やツール名で試すか、Digi に日本語で質問してください。',
      browseGuides: '35 のガイドを見る', browseSoftware: 'ソフトウェアを見る', askThis: 'Digi に質問 →',
      notFinding: '見つかりませんか？', askQ: '「{q}」を Digi に質問', askDesc: 'わかりやすい言葉で、ハブ内のリンク付きで回答します。',
      foot: '<kbd>↑</kbd><kbd>↓</kbd> 移動 · <kbd>↵</kbd> 開く · <kbd>Esc</kbd> 閉じる', askDigi: 'Digi に聞く ✨',
      resultsAria: '検索結果', filtersAria: '種類で絞り込む', catMarkets: 'マーケット', catNews: '技術ニュース', catQuiz: '技術クイズ', catTerminal: 'ターミナル', catExplore: '探索'
    },
    zh: {
      commLabel: '社区', commPost: '发个帖子', commChat: '打开实时聊天', commNote: '公开 · 无需账户。',
      searchPh: '搜索指南、工具、游戏和文章…', searchTitle: '搜索 Digital Infohub', searchAria: '搜索 Digital Infohub',
      filterAll: '全部', filterGuides: '指南', filterTools: '工具', filterGames: '游戏', filterArticles: '文章',
      recent: '最近搜索', saved: '你保存的页面', start: '从这里开始', popular: '热门',
      emptySearch: '没有找到“{q}”。', emptyTry: '试试更短的词、工具名称，或直接用中文问 Digi。',
      browseGuides: '浏览 35 篇指南', browseSoftware: '浏览软件', askThis: '就此问 Digi →',
      notFinding: '没找到？', askQ: '问 Digi 关于“{q}”', askDesc: '用通俗语言回答，并附上站内链接。',
      foot: '<kbd>↑</kbd><kbd>↓</kbd> 移动 · <kbd>↵</kbd> 打开 · <kbd>Esc</kbd> 关闭', askDigi: '改用 Digi 提问 ✨',
      resultsAria: '搜索结果', filtersAria: '按类型筛选', catMarkets: '行情', catNews: '科技新闻', catQuiz: '科技问答', catTerminal: '终端', catExplore: '探索'
    },
    de: {
      commLabel: 'Community', commPost: 'Beitrag teilen', commChat: 'Live-Chat öffnen', commNote: 'Öffentlich – kein Konto nötig.',
      searchPh: 'Guides, Tools, Spiele und Artikel durchsuchen…', searchTitle: 'Digital Infohub durchsuchen', searchAria: 'Digital Infohub durchsuchen',
      filterAll: 'Alles', filterGuides: 'Guides', filterTools: 'Tools', filterGames: 'Spiele', filterArticles: 'Artikel',
      recent: 'Letzte Suchen', saved: 'Von dir gespeichert', start: 'Hier starten', popular: 'Gerade beliebt',
      emptySearch: 'Keine Treffer für „{q}“.', emptyTry: 'Versuche ein kürzeres Wort, einen Toolnamen oder frag Digi auf Deutsch.',
      browseGuides: '35 Guides ansehen', browseSoftware: 'Software ansehen', askThis: 'Digi dazu fragen →',
      notFinding: 'Nichts gefunden?', askQ: 'Digi zu „{q}“ fragen', askDesc: 'Eine Antwort in klarer Sprache, mit Links zurück in den Hub.',
      foot: '<kbd>↑</kbd><kbd>↓</kbd> bewegen · <kbd>↵</kbd> öffnen · <kbd>Esc</kbd> schließen', askDigi: 'Stattdessen Digi fragen ✨',
      resultsAria: 'Suchergebnisse', filtersAria: 'Nach Typ filtern', catMarkets: 'Märkte', catNews: 'Tech-News', catQuiz: 'Tech-Quiz', catTerminal: 'Terminal', catExplore: 'Entdecken'
    },
    ko: {
      commLabel: '커뮤니티', commPost: '글 남기기', commChat: '라이브 채팅 열기', commNote: '공개 · 계정 불필요.',
      searchPh: '가이드, 도구, 게임, 글 검색…', searchTitle: 'Digital Infohub 검색', searchAria: 'Digital Infohub 검색',
      filterAll: '전체', filterGuides: '가이드', filterTools: '도구', filterGames: '게임', filterArticles: '글',
      recent: '최근 검색', saved: '내가 저장한 페이지', start: '여기서 시작', popular: '지금 인기',
      emptySearch: '“{q}”와 일치하는 결과가 없습니다.', emptyTry: '더 짧은 단어나 도구 이름을 입력하거나 Digi에게 한국어로 물어보세요.',
      browseGuides: '가이드 35개 보기', browseSoftware: '소프트웨어 보기', askThis: 'Digi에게 묻기 →',
      notFinding: '찾지 못했나요?', askQ: '“{q}”을(를) Digi에게 묻기', askDesc: '쉬운 말로 답하고 허브 링크를 함께 보여 줍니다.',
      foot: '<kbd>↑</kbd><kbd>↓</kbd> 이동 · <kbd>↵</kbd> 열기 · <kbd>Esc</kbd> 닫기', askDigi: '대신 Digi에게 묻기 ✨',
      resultsAria: '검색 결과', filtersAria: '유형별로 필터', catMarkets: '마켓', catNews: '기술 뉴스', catQuiz: '기술 퀴즈', catTerminal: '터미널', catExplore: '둘러보기'
    }
  };
  var FILTERS = [['all', 'filterAll', 'Everything'], ['guide', 'filterGuides', 'Guides'], ['app', 'filterTools', 'Tools'], ['game', 'filterGames', 'Games'], ['blog', 'filterArticles', 'Articles']];
  function uiT(key, fallback, vars) {
    var T = window.DIH_HUB_LANG;
    var value = T && typeof T.t === 'function' ? T.t(key) : '';
    if (!value || value === key) {
      var code = 'en';
      try {
        if (window.DIH_LANG && typeof window.DIH_LANG.lang === 'function') code = window.DIH_LANG.lang();
        else code = (document.documentElement.lang || 'en').slice(0, 2);
      } catch (e) {}
      var dict = SEARCH[code] || SEARCH.en;
      value = dict[key] || fallback;
    }
    if (vars) Object.keys(vars).forEach(function (k) { value = value.split('{' + k + '}').join(vars[k]); });
    return value;
  }
  function commT(key, fallback) { return uiT(key, fallback); }

  /* Listing pages are catalogued as "page"; read their real section from the
     path so search results and saved rows carry the right icon and label. */
  function rowCat(row) {
    if (!row) return 'page';
    if (row.cat && row.cat !== 'page') return row.cat;
    var p = norm(row.path || '');
    if (/^\/software/.test(p)) return 'software';
    if (/^\/games|^\/vrgames/.test(p)) return 'games';
    if (/^\/blog|^\/post\//.test(p)) return 'blog';
    return row.cat || 'page';
  }
  function cleanTitle(t) {
    return String(t || '').split(' | ')[0].split(' — ')[0].split('｜')[0].trim();
  }

  /* ------------------------------------------------------------- catalog */
  function loadCatalog(cb) {
    if (catalog.length) { cb(catalog); return; }
    if (window.DIH_CATALOG) { catalog = window.DIH_CATALOG; cb(catalog); return; }
    var done = false;
    function finish(rows) {
      if (done) return;
      done = true;
      catalog = rows || [];
      cb(catalog);
    }
    /* hub.js may have inserted the shared catalog tag already. Its onload may
       have fired before this loader existed, so poll the global instead of
       relying on a queue that only one loader can drain. */
    var existing = document.querySelector('script[src*="catalog.js"]');
    if (existing) {
      var tries = 0;
      var timer = setInterval(function () {
        if (window.DIH_CATALOG) { clearInterval(timer); finish(window.DIH_CATALOG); }
        else if (++tries > 125) { clearInterval(timer); finish([]); }
      }, 40);
      return;
    }
    var s = document.createElement('script');
    s.src = '/assets/catalog.js?v=20261204';
    s.async = true;
    s.onload = function () { finish(window.DIH_CATALOG || []); };
    s.onerror = function () { finish([]); };
    document.head.appendChild(s);
  }
  function indexCatalog() {
    index = {};
    catalog.forEach(function (row) {
      if (row && row.path) index[norm(row.path)] = row;
    });
  }

  /* -------------------------------------------------------- visit memory */
  function state() {
    var s = readJSON(VISIT_KEY, null);
    if (!s || typeof s !== 'object' || Array.isArray(s)) s = {};
    if (!Array.isArray(s.visits)) s.visits = [];
    if (!Array.isArray(s.days)) s.days = [];
    if (typeof s.searches !== 'number') s.searches = 0;
    if (!s.unlocked || typeof s.unlocked !== 'object') s.unlocked = {};
    return s;
  }
  function saveState(s) { writeJSON(VISIT_KEY, s); }

  function recordVisit() {
    var s = state();
    var path = here();
    var now = Date.now();
    var recent = s.visits[0];
    if (!recent || recent.path !== path || now - recent.at > 60000) {
      s.visits.unshift({ path: path, title: titleFor(path), cat: catOf(path), at: now });
    }
    s.visits = s.visits.slice(0, 80);
    var day = new Date().toDateString();
    if (s.days.indexOf(day) === -1) s.days.push(day);
    s.days = s.days.slice(-90);
    saveState(s);
    checkAchievements(s, true);
  }

  function uniqueVisits(s) {
    var seen = {}, out = [];
    s.visits.forEach(function (v) {
      if (!v || !v.path || seen[v.path]) return;
      seen[v.path] = 1;
      out.push(v);
    });
    return out;
  }
  function visitsOfCat(s, cats) {
    return uniqueVisits(s).filter(function (v) { return cats.indexOf(v.cat) !== -1; }).length;
  }

  /* --------------------------------------------------------- achievements */
  var ACHIEVEMENTS = [
    { id: 'first-steps', name: 'First steps', icon: '🌱', desc: 'Open three different pages.',
      progress: function (s) { return [uniqueVisits(s).length, 3]; } },
    { id: 'tool-explorer', name: 'Tool explorer', icon: '🛠️', desc: 'Open five of the free browser tools.',
      progress: function (s) { return [visitsOfCat(s, ['app', 'software']), 5]; } },
    { id: 'knowledge-seeker', name: 'Knowledge seeker', icon: '📚', desc: 'Read three tech guides.',
      progress: function (s) { return [visitsOfCat(s, ['guide']), 3]; } },
    { id: 'game-explorer', name: 'Game explorer', icon: '🎮', desc: 'Try two games from the arcade.',
      progress: function (s) { return [visitsOfCat(s, ['game']), 2]; } },
    { id: 'market-watcher', name: 'Market watcher', icon: '📈', desc: 'Check the markets or MarketLens.',
      progress: function (s) {
        var hit = uniqueVisits(s).filter(function (v) {
          return v.cat === 'markets' || v.path === '/coincompass' || v.path === '/software/marketlens';
        }).length;
        return [hit, 1];
      } },
    { id: 'curator', name: 'Curator', icon: '⭐', desc: 'Save three pages to your hub.',
      progress: function () { return [saved().length, 3]; } },
    { id: 'pathfinder', name: 'Pathfinder', icon: '🔎', desc: 'Search the whole hub from the keyboard.',
      progress: function (s) { return [s.searches, 1]; } },
    { id: 'regular', name: 'Regular', icon: '🗓️', desc: 'Visit on three different days.',
      progress: function (s) { return [s.days.length, 3]; } }
  ];

  function checkAchievements(s, announce) {
    s = s || state();
    var changed = false;
    ACHIEVEMENTS.forEach(function (a) {
      var p = a.progress(s);
      if (p[0] >= p[1] && !s.unlocked[a.id]) {
        s.unlocked[a.id] = Date.now();
        changed = true;
        if (announce) {
          toast(a.icon + ' ' + a.name + ' — achievement unlocked');
          ping('open');
        }
      }
    });
    if (changed) saveState(s);
    return s;
  }
  function achievedCount(s) {
    s = s || state();
    return ACHIEVEMENTS.filter(function (a) { return !!s.unlocked[a.id]; }).length;
  }

  /* --------------------------------------------------------------- saved */
  function saved() {
    var list = readJSON(SAVE_KEY, []);
    return Array.isArray(list) ? list : [];
  }
  function isSaved(path) { return saved().some(function (r) { return r.path === path; }); }
  function toggleSave() {
    var path = here();
    var list = saved();
    var at = list.findIndex(function (r) { return r.path === path; });
    if (at === -1) {
      list.unshift({ path: path, title: titleFor(path), cat: catOf(path), at: Date.now() });
      toast('⭐ Saved to your hub');
      ping('click');
    } else {
      list.splice(at, 1);
      toast('Removed from saved');
      ping('click');
    }
    writeJSON(SAVE_KEY, list.slice(0, 60));
    paintSaveButton();
    checkAchievements(state(), true);
  }
  function paintSaveButton() {
    var btn = document.querySelector('.dih-save-btn');
    if (!btn) return;
    var on = isSaved(here());
    btn.classList.toggle('is-saved', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.setAttribute('aria-label', on ? 'Remove this page from your saved pages' : 'Save this page');
    btn.title = on ? 'Saved — click to remove' : 'Save this page';
  }

  /* -------------------------------------------------------------- search */
  var overlay, input, resultsEl, filtersEl, active = -1, hits = [], lastQuery = '', filter = 'all';

  var START_PAGES = ['/techtopics', '/software', '/games', '/coincompass', '/blog', '/terminal'];
  var POPULAR = ['invoice', 'AI', 'passwords', '2048', 'quantum', 'travel'];

  /* The hub is bilingual, so search is too: "invoice" should still find the
     請求書メーカー, and 請求書 should find the English invoice generator. The
     first aliases in each list are the closest equivalents; later ones are
     looser ("business", "freelance") and rank below them. */
  var SYNONYMS = {
    invoice: ['請求書', 'インボイス', 'seikyusho', 'billing', 'bill', 'receipt', 'freelance', 'small business'],
    '請求書': ['invoice', 'seikyusho', 'billing', '請求'],
    'インボイス': ['invoice', '請求書', 'seikyusho'],
    billing: ['invoice', '請求書', 'seikyusho', 'bill'],
    bill: ['invoice', 'billing', '請求書'],
    receipt: ['invoice', '領収書', 'seikyusho'],
    freelance: ['請求書', 'seikyusho', 'invoice', 'フリーランス', '確定申告', 'kakutei', 'small business'],
    'フリーランス': ['freelance', 'invoice', '請求書', 'seikyusho'],
    tax: ['確定申告', 'kakutei', '税金', 'furusato', 'invoice'],
    '確定申告': ['tax', 'kakutei', 'invoice', '請求書'],
    resume: ['履歴書', 'rirekisho', 'cv'],
    '履歴書': ['resume', 'rirekisho', 'cv'],
    cv: ['resume', '履歴書', 'rirekisho'],
    salary: ['手取り', 'tedori', '給与', 'pay'],
    '手取り': ['salary', 'tedori', 'pay', '給与'],
    travel: ['旅行', 'tabikumi', 'trip', 'planner'],
    '旅行': ['travel', 'tabikumi', 'trip'],
    card: ['名刺', 'business card'],
    '名刺': ['business card', 'card']
  };

  /* Plain substring matching finds "tax" inside "robotaxi". For Latin words,
     require a word start (which still allows plurals like "invoices"). CJK has
     no spaces, so keep the simple substring test there. */
  function hasWord(text, term) {
    if (!term || text.indexOf(term) === -1) return false;
    if (!/^[\x20-\x7E]+$/.test(term)) return true;
    try { return new RegExp('(^|[^a-z0-9])' + reEsc(term)).test(text); } catch (e) { return true; }
  }

  function aliasScore(row, term, rank) {
    var title = String(row.title || '').toLowerCase();
    var desc = String(row.desc || '').toLowerCase();
    var kw = String(row.kw || '').toLowerCase();
    var path = String(row.path || '').toLowerCase();
    term = String(term).toLowerCase();
    var strong = rank <= 2;
    /* Loose aliases ("small business", "freelance") help tools and reading,
       but would drag unrelated listings and games into an invoice search. */
    if (!strong && ['page', 'about', 'home', 'game', 'games', 'terminal'].indexOf(rowCat(row)) !== -1) return 0;
    if (hasWord(title, term)) return strong ? 7 : 3;
    if (hasWord(desc, term)) return strong ? 5 : 2;
    if (hasWord(kw, term)) return strong ? 4 : 2;
    if (hasWord(path, term)) return strong ? 3 : 1;
    return 0;
  }

  function searchRows(q) {
    var words = String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return catalog.map(function (row) {
      var title = String(row.title || '').toLowerCase();
      var desc = String(row.desc || '').toLowerCase();
      var kw = String(row.kw || '').toLowerCase();
      var path = String(row.path || '').toLowerCase();
      var score = 0, aliasOnly = 0, missed = false;

      words.forEach(function (w) {
        var direct = hasWord(title, w) ? 10
          : hasWord(desc, w) ? 6
          : hasWord(kw, w) ? 5
          : hasWord(path, w) ? 4 : 0;
        var best = direct;
        (SYNONYMS[w] || []).forEach(function (alias, k) {
          var s = aliasScore(row, alias, k);
          if (s > best) best = s;
        });
        if (!best) missed = true;
        if (!direct) aliasOnly += 1;
        score += best;
      });

      return missed || !score ? null : { row: row, score: score, aliasOnly: aliasOnly };
    }).filter(Boolean)
      /* Direct hits first; within each tier the best score wins. */
      .sort(function (a, b) { return (a.aliasOnly - b.aliasOnly) || (b.score - a.score); })
      .slice(0, 20)
      .map(function (r) { return r.row; });
  }

  function mark(text, q) {
    var safe = esc(text);
    var words = String(q || '').toLowerCase().split(/\s+/).filter(function (w) { return w.length > 1; });
    if (!words.length) return safe;
    var pat = words.sort(function (a, b) { return b.length - a.length; }).map(reEsc).join('|');
    try { return safe.replace(new RegExp('(' + pat + ')', 'gi'), '<mark>$1</mark>'); } catch (e) { return safe; }
  }

  function rowHTML(row, q, i) {
    var meta = catMeta(rowCat(row));
    return '<a class="dih-search-hit" role="option" aria-selected="false" data-hit="' + i + '" href="' + esc(row.path) + '">' +
      '<span class="dih-search-ico" aria-hidden="true">' + meta.icon + '</span>' +
      '<span class="dih-search-copy"><strong>' + mark(cleanTitle(row.title), q) + '</strong>' +
      '<span>' + mark(String(row.desc || '').slice(0, 120), q) + '</span></span>' +
      '<span class="dih-search-kind">' + esc(meta.short) + '</span>' +
    '</a>';
  }

  /* Posting and chat are the two things visitors most often ask where to
     find, so they lead the search panel instead of sitting below 20 results. */
  function wantsCommunity(q) {
    return /(\bposts?\b|\bposting\b|\bchats?\b|\bcommunity\b|\blounge\b|\btalk\b|投稿|チャット|コミュニティ|发帖|聊天|社区|beitrag|plaudern|커뮤니티|채팅)/i.test(String(q || ''));
  }

  function communityHTML() {
    var label = esc(commT('commLabel', 'Community'));
    return '<div class="dih-search-group dih-search-community">' +
      '<p class="dih-search-group-label">' + label + '</p>' +
      '<a class="dih-search-hit" role="option" aria-selected="false" href="/community/post">' +
        '<span class="dih-search-ico" aria-hidden="true">✍️</span>' +
        '<span class="dih-search-copy"><strong>' + esc(commT('commPost', 'Share a post')) + '</strong><span>' + esc(commT('commNote', 'Public — no account needed.')) + '</span></span>' +
        '<span class="dih-search-kind">' + label + '</span></a>' +
      '<a class="dih-search-hit" role="option" aria-selected="false" href="/community/chat">' +
        '<span class="dih-search-ico" aria-hidden="true">💬</span>' +
        '<span class="dih-search-copy"><strong>' + esc(commT('commChat', 'Open the live chat')) + '</strong><span>' + esc(commT('commNote', 'Public — no account needed.')) + '</span></span>' +
        '<span class="dih-search-kind">' + label + '</span></a>' +
    '</div>';
  }

  function renderResults(q) {
    lastQuery = q;
    active = -1;
    var query = String(q || '').trim();
    if (!query) {
      var recents = readJSON(SEARCH_KEY, []);
      var savedList = saved();
      var html = communityHTML();
      if (recents.length) {
        html += '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(uiT('recent', 'Recent searches')) + '</p><div class="dih-search-chips">' +
          recents.map(function (r) { return '<button type="button" data-search-chip="' + esc(r) + '">' + esc(r) + '</button>'; }).join('') +
          '</div></div>';
      }
      if (savedList.length) {
        html += '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(uiT('saved', 'Saved by you')) + '</p>' +
          savedList.slice(0, 3).map(function (row, i) { return rowHTML(row, '', i); }).join('') + '</div>';
      }
      html += '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(uiT('start', 'Start here')) + '</p>' +
        START_PAGES.map(function (p, i) {
          var row = index[p];
          return row ? rowHTML(row, '', 100 + i) : '';
        }).join('') + '</div>';
      html += '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(uiT('popular', 'Popular right now')) + '</p><div class="dih-search-chips">' +
        POPULAR.map(function (p) { return '<button type="button" data-search-chip="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') +
        '</div></div>';
      resultsEl.innerHTML = html;
      wireResults();
      /* The two community links are real options: put the first one in the
         keyboard model so ArrowDown/Enter works from an empty query too. */
      hits = Array.prototype.slice.call(resultsEl.querySelectorAll('.dih-search-hit'));
      if (hits.length) setActive(0, false);
      return;
    }

    var rows = searchRows(query);
    var community = filter === 'all' && wantsCommunity(query) ? communityHTML() : '';
    if (filter !== 'all') {
      rows = rows.filter(function (row) {
        if (filter === 'app') return row.cat === 'app' || row.cat === 'software' || row.cat === 'japanese';
        return row.cat === filter;
      });
    }
    if (!rows.length) {
      resultsEl.innerHTML = community + '<div class="dih-search-empty"><strong>' + uiT('emptySearch', 'Nothing matched “{q}”.', { q: esc(query) }) + '</strong>' +
        '<p>' + esc(uiT('emptyTry', 'Try a shorter word, a tool name, or ask Digi in plain English.')) + '</p>' +
        '<div class="dih-search-actions"><a class="is-primary" href="/digi?q=' + encodeURIComponent(query.slice(0, 300)) + '">' + esc(uiT('askThis', 'Ask Digi about this →')) + '</a>' +
        '<a href="/techtopics">' + esc(uiT('browseGuides', 'Browse 35 guides')) + '</a><a href="/software">' + esc(uiT('browseSoftware', 'Browse software')) + '</a></div></div>';
      wireResults();
      hits = Array.prototype.slice.call(resultsEl.querySelectorAll('.dih-search-hit'));
      if (hits.length) setActive(0, false);
      return;
    }

    var order = ['guide', 'app', 'game', 'blog', 'markets', 'news', 'japanese', 'page'];
    var groups = {}, groupOrder = [];
    rows.forEach(function (row) {
      var key = rowCat(row);
      if (key === 'software') key = 'app';
      if (key === 'games') key = 'game';
      if (order.indexOf(key) === -1) key = 'page';
      if (!groups[key]) groupOrder.push(key);
      (groups[key] = groups[key] || []).push(row);
    });
    var n = 0;
    /* Rows already arrive best-first, so the group that appears first is the
       most relevant one — the 請求書メーカー follows the English invoice tool
       instead of sitting below weaker matches from other sections. */
    resultsEl.innerHTML = community + groupOrder.map(function (key) {
      return '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(catLabel(key)) +
        ' <span>' + groups[key].length + '</span></p>' +
        groups[key].map(function (row) { return rowHTML(row, query, n++); }).join('') + '</div>';
    }).join('') +
      '<div class="dih-search-group"><p class="dih-search-group-label">' + esc(uiT('notFinding', 'Not finding it?')) + '</p>' +
      '<a class="dih-search-hit dih-search-ask" role="option" aria-selected="false" href="/digi?q=' + encodeURIComponent(query.slice(0, 300)) + '">' +
        '<span class="dih-search-ico" aria-hidden="true">✨</span>' +
        '<span class="dih-search-copy"><strong>' + uiT('askQ', 'Ask Digi about “{q}”', { q: esc(query) }) + '</strong><span>' + esc(uiT('askDesc', 'An answer in plain English, with links back into the hub.')) + '</span></span>' +
        '<span class="dih-search-kind">AI</span></a></div>';
    wireResults();
    hits = Array.prototype.slice.call(resultsEl.querySelectorAll('.dih-search-hit'));
    setActive(0, false);
  }

  function wireResults() {
    resultsEl.querySelectorAll('[data-search-chip]').forEach(function (chip) {
      chip.addEventListener('click', function () {
        input.value = chip.getAttribute('data-search-chip');
        renderResults(input.value);
        input.focus();
      });
    });
    resultsEl.querySelectorAll('.dih-search-hit').forEach(function (a) {
      a.addEventListener('click', function () {
        pushSearch(lastQuery);
        closeSearch();
      });
    });
  }

  function setActive(i, scroll) {
    if (!hits.length) return;
    if (i < 0) i = hits.length - 1;
    if (i >= hits.length) i = 0;
    hits.forEach(function (h, k) {
      h.classList.toggle('is-active', k === i);
      h.setAttribute('aria-selected', k === i ? 'true' : 'false');
    });
    active = i;
    if (scroll !== false) hits[i].scrollIntoView({ block: 'nearest' });
  }

  function pushSearch(q) {
    q = String(q || '').trim();
    if (!q) return;
    var log = readJSON(SEARCH_KEY, []);
    if (!Array.isArray(log)) log = [];
    log = log.filter(function (x) { return String(x).toLowerCase() !== q.toLowerCase(); });
    log.unshift(q);
    writeJSON(SEARCH_KEY, log.slice(0, 6));
    var s = state();
    s.searches += 1;
    saveState(s);
    checkAchievements(s, true);
  }

  function applyFilter(next) {
    filter = next || 'all';
    filtersEl.querySelectorAll('[data-filter]').forEach(function (b) {
      var on = b.getAttribute('data-filter') === filter;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    renderResults(input.value);
  }

  function applySearchChrome() {
    if (!overlay || !input) return;
    input.placeholder = uiT('searchPh', 'Search guides, tools, games and articles…');
    input.setAttribute('aria-label', uiT('searchAria', 'Search Digital Infohub'));
    var title = overlay.querySelector('#dihSearchTitle');
    if (title) title.textContent = uiT('searchTitle', 'Search Digital Infohub');
    filtersEl.setAttribute('aria-label', uiT('filtersAria', 'Filter results by type'));
    FILTERS.forEach(function (f) {
      var b = overlay.querySelector('[data-filter="' + f[0] + '"]');
      if (b) b.textContent = uiT(f[1], f[2]);
    });
    resultsEl.setAttribute('aria-label', uiT('resultsAria', 'Search results'));
    var hint = overlay.querySelector('.dih-search-foot span');
    if (hint) hint.innerHTML = uiT('foot', '<kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>↵</kbd> to open · <kbd>Esc</kbd> to close');
    var digi = overlay.querySelector('.dih-search-foot a');
    if (digi) digi.textContent = uiT('askDigi', 'Ask Digi instead ✨');
  }

  function buildSearch() {
    overlay = document.createElement('div');
    overlay.className = 'dih-search';
    overlay.id = 'dihSearch';
    overlay.hidden = true;
    overlay.innerHTML =
      '<div class="dih-search-panel" role="dialog" aria-modal="true" aria-labelledby="dihSearchTitle">' +
        '<h2 class="dih-sr-only" id="dihSearchTitle">Search Digital Infohub</h2>' +
        '<div class="dih-search-bar">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
          '<input id="dihSearchInput" type="search" placeholder="Search guides, tools, games and articles…" aria-label="Search Digital Infohub" autocomplete="off" maxlength="120" role="combobox" aria-expanded="true" aria-controls="dihSearchResults">' +
          '<button type="button" class="dih-search-close" aria-label="Close search">Esc</button>' +
        '</div>' +
        '<div class="dih-search-filters" role="tablist" aria-label="Filter results by type">' +
          FILTERS.map(function (f, i) {
            return '<button type="button" role="tab" aria-selected="' + (i === 0 ? 'true' : 'false') + '" class="' + (i === 0 ? 'is-on' : '') + '" data-filter="' + f[0] + '">' + f[2] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="dih-search-body" id="dihSearchResults" role="listbox" aria-label="Search results"></div>' +
        '<div class="dih-search-foot"><span><kbd>↑</kbd><kbd>↓</kbd> to move · <kbd>↵</kbd> to open · <kbd>Esc</kbd> to close</span>' +
        '<a href="/digi">Ask Digi instead ✨</a></div>' +
      '</div>';
    document.body.appendChild(overlay);

    input = overlay.querySelector('#dihSearchInput');
    resultsEl = overlay.querySelector('#dihSearchResults');
    filtersEl = overlay.querySelector('.dih-search-filters');
    applySearchChrome();

    var timer = null;
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { renderResults(input.value); }, 70);
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') {
        /* A fast typist can hit Enter before the 70ms render lands; resolve
           the current query first so the top result opens, not Digi. */
        if (input.value.trim() && input.value.trim() !== lastQuery) renderResults(input.value);
        if (hits.length && active >= 0) { e.preventDefault(); hits[active].click(); }
        else if (input.value.trim()) {
          e.preventDefault();
          pushSearch(input.value);
          location.href = '/digi?q=' + encodeURIComponent(input.value.trim().slice(0, 300));
        }
      } else if (e.key === 'Escape') { e.preventDefault(); closeSearch(); }
    });
    filtersEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-filter]');
      if (btn) applyFilter(btn.getAttribute('data-filter'));
    });
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) closeSearch();
      if (e.target.closest('.dih-search-close')) closeSearch();
    });
    var btn = document.querySelector('.dih-search-btn');
    if (btn) btn.addEventListener('click', function () { openSearch(''); });
    renderResults('');
    document.addEventListener('dih:langchange', function () {
      applySearchChrome();
      if (overlay && !overlay.hidden) renderResults(input.value);
    });
  }

  var searchOpener = null;
  function openSearch(q) {
    if (!overlay) return;
    searchOpener = document.activeElement;
    applySearchChrome();
    overlay.hidden = false;
    document.body.classList.add('dih-searching');
    if (typeof q === 'string' && q) input.value = q;
    renderResults(input.value);
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
    setTimeout(function () { input.focus({ preventScroll: true }); if (input.value) input.select(); }, 40);
  }
  function closeSearch() {
    if (!overlay || overlay.hidden) return;
    overlay.classList.remove('is-open');
    document.body.classList.remove('dih-searching');
    var btn = document.querySelector('.dih-search-btn');
    if (searchOpener && document.contains(searchOpener) && searchOpener !== document.body) {
      searchOpener.focus({ preventScroll: true });
    } else if (btn) {
      btn.focus({ preventScroll: true });
    }
    searchOpener = null;
    setTimeout(function () { if (!overlay.classList.contains('is-open')) overlay.hidden = true; }, reduced ? 0 : 180);
  }

  /* The homepage hero started life as the rule-based Hub Guide. Point that
     same field at the universal search, so Ctrl+K and the hero bar share one
     result list and one keyboard model. */
  function wireHeroSearch() {
    var hero = document.getElementById('homeGuide') || document.querySelector('.hero .hub-ai');
    if (!hero) return;
    hero.setAttribute('data-hub-ready', '1');
    hero.classList.add('dih-hero-search');
    var LT = window.DIH_HUB_LANG;
    var tx = function (key, fallback) { return LT && LT.t ? (LT.t(key) || fallback) : fallback; };
    hero.innerHTML =
      '<div class="hero-search-trigger">' +
        '<span class="hub-ai-mark" aria-hidden="true">⌕</span>' +
        '<input class="hero-search-input" type="search" autocomplete="off" maxlength="200"' +
          ' placeholder="' + tx('searchPh', 'Search tools, guides, games and posts') + '"' +
          ' aria-label="' + tx('searchAria', 'Search Digital Infohub') + '" aria-haspopup="dialog" aria-controls="dihSearch">' +
        '<kbd class="hero-search-kbd" aria-hidden="true">Enter</kbd>' +
        '<button type="button" class="hero-search-trigger-btn">' + tx('search', 'Search') + '</button>' +
      '</div>' +
      '<a class="hero-digi-link" href="/digi" title="Digi" aria-label="Digi">✦<span> Digi</span></a>';
    var trigger = hero.querySelector('.hero-search-trigger');
    if (!trigger) return;
    var field = hero.querySelector('.hero-search-input');
    var go = function () { openSearch(field ? field.value : ''); };
    if (field) {
      field.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); go(); }
      });
      field.addEventListener('input', function () {
        if (field.value) go();
      });
    }
    var submit = hero.querySelector('.hero-search-trigger-btn');
    if (submit) submit.addEventListener('click', function (e) { e.preventDefault(); go(); });
    trigger.addEventListener('click', function (e) {
      if (e.target === field) return;
      if (field && e.target !== submit) { e.preventDefault(); field.focus(); }
    });
    document.addEventListener('dih:langchange', function () {
      var L2 = window.DIH_HUB_LANG;
      var t2 = function (key, fallback) { return L2 && L2.t ? (L2.t(key) || fallback) : fallback; };
      var text = hero.querySelector('.hero-search-input');
      var btn = hero.querySelector('.hero-search-trigger-btn');
      if (text) { text.placeholder = t2('searchPh', 'Search tools, guides, games and posts'); text.setAttribute('aria-label', t2('searchAria', 'Search Digital Infohub')); }
      if (btn) btn.textContent = t2('search', 'Search');
      trigger.removeAttribute('aria-label');
    });

    /* hub.js can still finish its own async mount after us on a slow first
       visit. If it replaces the trigger, put the one-search version back. */
    if (!hero.getAttribute('data-dih-search-guard') && 'MutationObserver' in window) {
      hero.setAttribute('data-dih-search-guard', '1');
      new MutationObserver(function () {
        if (!hero.querySelector('.hero-search-trigger')) wireHeroSearch();
      }).observe(hero, { childList: true });
    }
  }

  /* A small typewriter under the hero title shows the kinds of things a
     visitor can do. It is decoration, so reduced-motion users see one phrase. */
  function wireHeroTypewriter() {
    var el = document.getElementById('heroTypewriter');
    if (!el) return;
    var phrases = [
      'edit a photo',
      'check a market',
      'make an invoice',
      'learn about AI',
      'play a quick game',
      'compress a PDF',
      'plan a trip',
      'write a résumé'
    ];
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.textContent = phrases[0];
      return;
    }
    var index = 0;
    var pos = 0;
    var deleting = false;
    function tick() {
      var word = phrases[index];
      if (!deleting) {
        pos += 1;
        el.textContent = word.slice(0, pos);
        if (pos === word.length) {
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
      } else {
        pos -= 1;
        el.textContent = word.slice(0, pos);
        if (pos === 0) {
          deleting = false;
          index = (index + 1) % phrases.length;
        }
      }
      setTimeout(tick, deleting ? 35 : 65);
    }
    tick();
  }

  /* ----------------------------------------------------------- your hub */
  var mine, mineTabs, mineBody, mineTab = 'saved';

  function hubHTML() {
    var s = state();
    var savedList = saved();
    var recents = uniqueVisits(s).slice(0, 12);
    var earned = achievedCount(s);
    var body = '';

    if (mineTab === 'saved') {
      body = savedList.length
        ? '<div class="dih-mine-list">' + savedList.map(function (row) {
            return '<div class="dih-mine-row"><a href="' + esc(row.path) + '">' +
              '<span class="dih-mine-ico">' + catMeta(rowCat(row)).icon + '</span>' +
              '<span><strong>' + esc(cleanTitle(row.title)) + '</strong><em>' + esc(catMeta(rowCat(row)).short) + '</em></span></a>' +
              '<button type="button" class="dih-mine-remove" data-unsave="' + esc(row.path) + '" aria-label="Remove ' + esc(row.title) + ' from saved">✕</button></div>';
          }).join('') + '</div>'
        : '<div class="dih-mine-empty"><strong>No saved pages yet.</strong><p>Use the ⭐ in the header on anything worth keeping — a guide, a tool, a game. It stays on this device.</p></div>';
    } else if (mineTab === 'recent') {
      body = recents.length
        ? '<div class="dih-mine-list">' + recents.map(function (row) {
            return '<a class="dih-mine-row" href="' + esc(row.path) + '">' +
              '<span class="dih-mine-ico">' + catMeta(rowCat(row)).icon + '</span>' +
              '<span><strong>' + esc(cleanTitle(row.title)) + '</strong><em>' + esc(catMeta(rowCat(row)).short) + '</em></span></a>';
          }).join('') + '</div>'
        : '<div class="dih-mine-empty"><strong>Nothing here yet.</strong><p>Pages you open show up here, newest first, so you can pick up where you left off.</p></div>';
    } else {
      body = '<p class="dih-mine-progress">' + earned + ' of ' + ACHIEVEMENTS.length + ' unlocked' +
        '<span><i style="width:' + Math.round(earned / ACHIEVEMENTS.length * 100) + '%"></i></span></p>' +
        '<div class="dih-ach-grid">' + ACHIEVEMENTS.map(function (a) {
          var p = a.progress(s);
          var done = !!s.unlocked[a.id];
          var pct = Math.min(100, Math.round(p[0] / p[1] * 100));
          return '<div class="dih-ach' + (done ? ' is-done' : '') + '">' +
            '<span class="dih-ach-icon">' + a.icon + '</span>' +
            '<strong>' + a.name + '</strong><p>' + a.desc + '</p>' +
            '<span class="dih-ach-bar"><i style="width:' + pct + '%"></i></span>' +
            '<em>' + (done ? 'Unlocked' : Math.min(p[0], p[1]) + ' / ' + p[1]) + '</em></div>';
        }).join('') + '</div>' +
        '<p class="dih-mine-note">Progress is stored on this device only. Nothing is uploaded and there is no account.</p>';
    }

    mineBody.innerHTML = body;
    mineBody.querySelectorAll('[data-unsave]').forEach(function (b) {
      b.addEventListener('click', function () {
        var path = b.getAttribute('data-unsave');
        writeJSON(SAVE_KEY, saved().filter(function (r) { return r.path !== path; }));
        paintSaveButton();
        renderHub();
      });
    });
    mineBody.querySelectorAll('a[href]').forEach(function (a) {
      a.addEventListener('click', function () { closeHub(); });
    });
    mineTabs.querySelectorAll('[data-tab]').forEach(function (b) {
      var on = b.getAttribute('data-tab') === mineTab;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderHub() { hubHTML(); }

  function openHub(tab) {
    if (!mine) return;
    if (tab) mineTab = tab;
    renderHub();
    mine.hidden = false;
    document.body.classList.add('dih-searching');
    requestAnimationFrame(function () { mine.classList.add('is-open'); });
    setTimeout(function () {
      var b = mine.querySelector('[data-tab].is-on');
      if (b) b.focus({ preventScroll: true });
    }, 40);
  }
  function closeHub() {
    if (!mine || mine.hidden) return;
    mine.classList.remove('is-open');
    document.body.classList.remove('dih-searching');
    var btn = document.querySelector('.dih-save-btn');
    if (btn) btn.focus({ preventScroll: true });
    setTimeout(function () { if (!mine.classList.contains('is-open')) mine.hidden = true; }, reduced ? 0 : 180);
  }

  function buildHub() {
    mine = document.createElement('div');
    mine.className = 'dih-search dih-mine';
    mine.hidden = true;
    mine.innerHTML =
      '<div class="dih-search-panel" role="dialog" aria-modal="true" aria-labelledby="dihMineTitle">' +
        '<div class="dih-mine-head">' +
          '<div><span class="dih-mine-kicker">Private to this device</span><h2 id="dihMineTitle">Your hub</h2></div>' +
          '<button type="button" class="dih-search-close" data-close-hub aria-label="Close your hub">Esc</button>' +
        '</div>' +
        '<div class="dih-mine-tabs" role="tablist" aria-label="Your hub sections">' +
          '<button type="button" role="tab" data-tab="saved" class="is-on" aria-selected="true">⭐ Saved</button>' +
          '<button type="button" role="tab" data-tab="recent" aria-selected="false">🕘 Recent</button>' +
          '<button type="button" role="tab" data-tab="progress" aria-selected="false">🏆 Progress</button>' +
        '</div>' +
        '<div class="dih-mine-body"></div>' +
      '</div>';
    document.body.appendChild(mine);
    mineTabs = mine.querySelector('.dih-mine-tabs');
    mineBody = mine.querySelector('.dih-mine-body');
    mineTabs.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]');
      if (!b) return;
      mineTab = b.getAttribute('data-tab');
      renderHub();
    });
    mine.addEventListener('click', function (e) {
      if (e.target === mine || e.target.closest('[data-close-hub]')) closeHub();
    });
  }

  /* ------------------------------------------------- header buttons + keys */
  function icon(paths) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  function injectButtons() {
    var actions = document.querySelector('.dih-actions');
    if (!actions) return;
    if (!actions.querySelector('.dih-search-btn')) {
      var searchBtn = document.createElement('button');
      searchBtn.type = 'button';
      searchBtn.className = 'dih-icon dih-search-btn';
      searchBtn.setAttribute('aria-label', 'Search Digital Infohub (Ctrl K)');
      searchBtn.title = 'Search the hub (⌘K)';
      searchBtn.innerHTML = icon('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>');
      var tools = actions.querySelector('.dih-tools');
      if (tools) actions.insertBefore(searchBtn, tools); else actions.insertBefore(searchBtn, actions.firstChild);
    }
    if (!actions.querySelector('.dih-save-btn')) {
      var saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'dih-icon dih-save-btn';
      saveBtn.setAttribute('aria-pressed', 'false');
      saveBtn.setAttribute('aria-label', 'Save this page');
      saveBtn.title = 'Save this page';
      saveBtn.innerHTML = icon('<path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.1L12 17l-5.6 3 1.3-6.1L3 9.6l6.3-.7L12 3Z"/>');
      saveBtn.addEventListener('click', function (e) {
        if (e.shiftKey) { openHub('progress'); return; }
        toggleSave();
      });
      var theme = actions.querySelector('[data-dih-theme]');
      if (theme) actions.insertBefore(saveBtn, theme); else actions.appendChild(saveBtn);
    }
    if (!actions.querySelector('.dih-hub-btn')) {
      var hubBtn = document.createElement('button');
      hubBtn.type = 'button';
      hubBtn.className = 'dih-icon dih-hub-btn';
      hubBtn.setAttribute('aria-label', 'Your hub — saved pages, recent pages and progress');
      hubBtn.title = 'Your hub';
      hubBtn.innerHTML = icon('<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H19v18l-7.5-4.5L4 21V4.5Z"/>');
      hubBtn.addEventListener('click', function () { openHub('saved'); });
      var saveBtn = actions.querySelector('.dih-save-btn');
      if (saveBtn) actions.insertBefore(hubBtn, saveBtn.nextSibling); else actions.appendChild(hubBtn);
    }

    /* Mobile: the header only keeps search and saved, so the drawer gets an
       explicit way into the same panel. */
    var drawerSub = document.querySelector('.dih-drawer-sub');
    if (drawerSub && !drawerSub.querySelector('[data-open-hub]')) {
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'dih-drawer-link';
      link.setAttribute('data-open-hub', '');
      link.textContent = '⭐ Your hub';
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var drawer = document.getElementById('dihDrawer');
        if (drawer) drawer.classList.remove('open');
        document.body.style.overflow = '';
        openHub('saved');
      });
      drawerSub.insertBefore(link, drawerSub.firstChild);
    }

    paintSaveButton();
  }

  function bindKeys() {
    document.addEventListener('keydown', function (e) {
      var t = e.target || {};
      var typing = /^(input|textarea|select)$/i.test(t.tagName || '') || t.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'k') {
        e.preventDefault();
        if (overlay && !overlay.hidden) closeSearch(); else openSearch('');
        return;
      }
      if (typing) return;
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openSearch('');
      }
      if ((e.key === 'Escape')) {
        if (overlay && !overlay.hidden) closeSearch();
        if (mine && !mine.hidden) closeHub();
      }
    });
  }

  /* ------------------------------------------------------------ related */
  var STOP = ('the a an and or of to in for on with from by as is are be this that these those ' +
    'your you our we it its at how what why when who which will can more most all about into ' +
    'digital infohub guide guides free best new 2026').split(' ');
  function tokens(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9faf]+/g, ' ')
      .split(' ').filter(function (w) { return w.length > 3 && STOP.indexOf(w) === -1; });
  }

  function relatedPicks() {
    var path = here();
    var row = index[path] || {
      path: path,
      title: String(document.title || '').split(' | ')[0],
      desc: (document.querySelector('meta[name="description"]') || {}).content || '',
      cat: catOf(path)
    };
    var myWords = tokens(row.title + ' ' + (row.desc || '') + ' ' + (row.kw || ''));
    var existing = {};
    document.querySelectorAll('.related a[href], .dih-related a[href]').forEach(function (a) {
      existing[norm(a.getAttribute('href'))] = 1;
    });
    var picks = catalog.map(function (c) {
      if (!c || norm(c.path) === path || existing[norm(c.path)]) return null;
      if (c.cat === 'about' || c.cat === 'home' || c.cat === 'page' || c.cat === 'terminal') return null;
      var words = tokens(c.title + ' ' + (c.desc || '') + ' ' + (c.kw || ''));
      var score = 0;
      if (c.cat === row.cat) score += 3;
      else if ((row.cat === 'guide' || row.cat === 'blog') && c.cat === 'app') score += 2;
      myWords.forEach(function (w) {
        if (words.indexOf(w) !== -1) score += 2;
        if (String(c.title).toLowerCase().indexOf(w) !== -1) score += 2;
      });
      return { row: c, score: score };
    }).filter(function (x) { return x && x.score >= 4; })
      .sort(function (a, b) { return b.score - a.score; });

    var out = picks.slice(0, 4).map(function (p) { return p.row; });
    if (out.length && out.every(function (r) { return r.cat === row.cat; })) {
      var cross = picks.filter(function (p) { return p.row.cat !== row.cat; })[0];
      if (cross) out[out.length - 1] = cross.row;
    }
    return out;
  }

  function injectRelated() {
    var path = here();
    if (path === '/' || !/^\/post\//.test(path) && !document.querySelector('article.article')) return;
    if (document.querySelector('.dih-related')) return;
    var picks = relatedPicks();
    if (picks.length < 2) return;
    var section = document.createElement('section');
    section.className = 'dih-related';
    section.setAttribute('aria-labelledby', 'dihRelatedTitle');
    section.innerHTML =
      '<div class="dih-related-head"><span class="dih-related-kicker">Keep exploring</span>' +
      '<h2 id="dihRelatedTitle">More from across the hub</h2></div>' +
      '<div class="dih-related-grid">' + picks.map(function (row) {
        var meta = catMeta(rowCat(row));
        return '<a class="dih-related-card" href="' + esc(row.path) + '">' +
          '<span class="dih-related-ico" aria-hidden="true">' + meta.icon + '</span>' +
          '<span class="dih-related-cat">' + esc(meta.short) + '</span>' +
          '<strong>' + esc(cleanTitle(row.title)) + '</strong>' +
          '<span class="dih-related-desc">' + esc(String(row.desc || '').slice(0, 110)) + '</span>' +
          '<em>Open →</em></a>';
      }).join('') + '</div>';
    var footer = document.querySelector('.dih-footer');
    if (footer && footer.parentNode) footer.parentNode.insertBefore(section, footer);
    else document.body.appendChild(section);
  }

  /* --------------------------------------------------------------- init */
  function boot() {
    if (!document.querySelector('.dih-header')) return;
    loadCatalog(function () {
      indexCatalog();
      injectButtons();
      buildSearch();
      wireHeroSearch();
      wireHeroTypewriter();
      buildHub();
      injectRelated();
      recordVisit();
      bindKeys();
      var q = '';
      try { q = new URLSearchParams(location.search).get('q') || ''; } catch (e) {}
      if (q) openSearch(q);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
