/* Digital Infohub homepage: ticker, market pulse, daily insight, AI dock. */
(function () {
  'use strict';

  var FINNHUB_KEY = 'd9t07ohr01qqd5j2v6rgd9t07ohr01qqd5j2v6s0';
  var STOCKS = [
    { sym: 'AAPL', name: 'Apple' },
    { sym: 'NVDA', name: 'NVIDIA' },
    { sym: 'MSFT', name: 'Microsoft' },
    { sym: 'GOOGL', name: 'Alphabet' }
  ];
  var CRYPTO = [
    { sym: 'BTC', id: 'bitcoin', name: 'Bitcoin' },
    { sym: 'ETH', id: 'ethereum', name: 'Ethereum' }
  ];

  /* Internal tech-news headlines keep the ticker useful and on-site. */
  var NEWS = [
    { t: 'AI hardware race moves beyond the cloud', u: '/post/ai-hardware-race-sept-2026' },
    { t: 'AI capex fatigue sparks tech sell-off', u: '/post/tech-market-sell-off-october-2026' },
    { t: 'Security budgets shift to AI-assisted response', u: '/post/cybersecurity-ai-investment-2026' },
    { t: 'Quantum milestones bring practical use closer', u: '/post/quantum-computing-breakthroughs-2026' },
    { t: 'AI wearables lose the screen', u: '/post/ai-wearables-2026' },
    { t: 'iPhone 2026: what actually changed', u: '/post/newest-iphone-2026' },
    { t: 'The professional checklist for staying safe online', u: '/post/how-to-stay-safe-online-2026' },
    { t: 'Model wars: DeepSeek, Grok and Qwen', u: '/post/ai-model-wars-august-2026' }
  ];

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function fetchTimeout(url, opts, ms) {
    var c = new AbortController();
    var t = setTimeout(function () { c.abort(); }, ms || 9000);
    return fetch(url, Object.assign({}, opts || {}, { signal: c.signal })).finally(function () { clearTimeout(t); });
  }

  /* ------------------------------------------------------------- market data */
  function getStocks(list) {
    return Promise.allSettled((list || STOCKS).map(function (s) {
      return fetchTimeout('https://finnhub.io/api/v1/quote?symbol=' + s.sym + '&token=' + FINNHUB_KEY)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || d.c == null) throw new Error('no data');
          return { sym: s.sym, name: s.name, price: Number(d.c), pct: Number(d.dp || 0) };
        });
    })).then(function (res) {
      return res.filter(function (r) { return r.status === 'fulfilled'; }).map(function (r) { return r.value; });
    });
  }

  function getCrypto(list) {
    var items = list || CRYPTO;
    var ids = items.map(function (c) { return c.id; }).join(',');
    return fetchTimeout('https://api.coingecko.com/api/v3/simple/price?ids=' + ids + '&vs_currencies=usd&include_24hr_change=true')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        return items.map(function (c) {
          var v = d && d[c.id];
          if (!v || v.usd == null) return null;
          return { sym: c.sym, name: c.name, price: Number(v.usd), pct: Number(v.usd_24h_change || 0), crypto: true };
        }).filter(Boolean);
      })
      .catch(function () { return []; });
  }

  function fmtPrice(item) {
    if (item.crypto) {
      if (item.price >= 1000) return '$' + item.price.toLocaleString('en-US', { maximumFractionDigits: 0 });
      return '$' + item.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    return '$' + item.price.toFixed(2);
  }

  /* ------------------------------------------------------------------ ticker */
  /* World headlines ride the same ticker as markets and hub analysis. They are
     fetched independently so a slow RSS bridge never holds up the prices. */
  var WORLD_FEEDS = [
    { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', tag: 'BBC World' },
    { url: 'https://www.theguardian.com/world/rss', tag: 'The Guardian' }
  ];
  var worldNews = [];
  var lastMarket = [];

  function loadWorldNews() {
    Promise.all(WORLD_FEEDS.map(function (feed) {
      return fetchTimeout('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed.url))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          return ((data && data.items) || []).slice(0, 4).map(function (item) {
            return { t: String(item.title || '').replace(/<[^>]*>/g, ''), u: item.link, tag: feed.tag, world: true };
          }).filter(function (item) { return item.t && item.u; });
        })
        .catch(function () { return []; });
    })).then(function (groups) {
      worldNews = [];
      groups.forEach(function (items) { worldNews = worldNews.concat(items); });
      var seen = {};
      worldNews = worldNews.filter(function (item) {
        var key = item.t.toLowerCase();
        if (seen[key] || NEWS.some(function (n) { return n.t.toLowerCase() === key; })) return false;
        seen[key] = true;
        return true;
      }).slice(0, 8);
      if (worldNews.length) buildTicker(lastMarket);
    });
  }

  function buildTicker(items) {
    var track = $('#tickerBar');
    if (!track) return;
    lastMarket = items || [];
    var nodes = [];
    items.forEach(function (it) {
      var up = it.pct >= 0;
      nodes.push('<a class="dih-ticker-item" href="/coincompass"><b>' + esc(it.sym) + '</b> ' + esc(fmtPrice(it)) +
        ' <span class="' + (up ? 'up' : 'down') + '">' + (up ? '▲' : '▼') + ' ' + Math.abs(it.pct).toFixed(2) + '%</span></a>');
    });
    NEWS.concat(worldNews).forEach(function (n) {
      nodes.push('<a class="dih-ticker-item news" href="' + esc(n.u) + '"><span class="news-tag">' + esc(n.tag || 'Tech news') + '</span> ' + esc(n.t) + ' →</a>');
    });
    track.innerHTML = nodes.join('') + nodes.join('');
    sizeTicker(track);
  }

  function sizeTicker(track) {
    if (reduced) { track.style.animation = 'none'; return; }
    /* Constant reading speed (~58 px/s) instead of a fixed duration, so a long
       feed never races past and a short one never crawls. */
    requestAnimationFrame(function () {
      var width = track.scrollWidth / 2;
      if (!width) return;
      var duration = Math.max(85, Math.min(320, width / 45));
      track.style.setProperty('--dih-ticker-duration', duration.toFixed(1) + 's');
      var ticker = track.closest('.dih-ticker');
      if (ticker) ticker.style.setProperty('--dih-ticker-duration', duration.toFixed(1) + 's');
    });
  }

  function renderPulse(items) {
    var grid = $('#pulseGrid');
    if (!grid) return;
    /* Four quotes keep the panel a calm 2×2 board. The old sixth and seventh
       tiles (plus a “deep dives” banner) turned the strip into a clutter. */
    var cards = items.slice(0, 4).map(function (it) {
      var up = it.pct >= 0;
      return '<a class="pulse-card" href="/coincompass">' +
        '<div class="pulse-left"><div class="pulse-sym">' + esc(it.sym) + '</div><div class="pulse-name">' + esc(it.name) + '</div></div>' +
        '<div class="pulse-right"><div class="pulse-price">' + esc(fmtPrice(it)) + '</div>' +
        '<div class="pulse-chg ' + (up ? 'up' : 'down') + '">' + (up ? '▲' : '▼') + ' ' + Math.abs(it.pct).toFixed(2) + '%</div></div></a>';
    });
    grid.innerHTML = cards.join('');
  }

  function loadMarkets() {
    Promise.all([getStocks(), getCrypto()]).then(function (res) {
      var items = res[0].concat(res[1]);
      if (!items.length) {
        buildTicker([]);
        var grid = $('#pulseGrid');
        if (grid) {
          grid.innerHTML =
            '<a class="pulse-card" href="/coincompass"><div class="pulse-left"><div class="pulse-sym">MARKETS</div><div class="pulse-name">Live quotes in CoinCompass</div></div><div class="pulse-right"><div class="pulse-price">→</div></div></a>' +
            '<a class="pulse-card" href="/post/tech-market-sell-off-october-2026"><div class="pulse-left"><div class="pulse-sym">ANALYSIS</div><div class="pulse-name">What the sell-off means</div></div><div class="pulse-right"><div class="pulse-price">→</div></div></a>' +
            '<a class="pulse-card" href="/techtopics"><div class="pulse-left"><div class="pulse-sym">GUIDES</div><div class="pulse-name">35 clear tech guides</div></div><div class="pulse-right"><div class="pulse-price">→</div></div></a>' +
            '<a class="pulse-card" href="/software"><div class="pulse-left"><div class="pulse-sym">TOOLS</div><div class="pulse-name">68 free browser tools</div></div><div class="pulse-right"><div class="pulse-price">→</div></div></a>';
        }
        return;
      }
      renderPulse(items);
      buildTicker(items);
    });
  }


  /* ----------------------------------------------------------- daily insight */
  function dailyInsight() {
    var host = $('#homeDailyInsight');
    if (!host) return;
    var tips = [
      { icon: '💡', label: 'Productivity', title: 'Use the 2-minute rule', text: 'If a task takes less than two minutes, do it now instead of adding it to a list. Your future self will thank you.' },
      { icon: '🔐', label: 'Security', title: 'Turn on passkeys', text: 'Passkeys are phishing-resistant and faster than passwords. Enable them for email, banking and your main SaaS accounts first.' },
      { icon: '🤖', label: 'AI prompting', title: 'Give the model a role', text: '“Act as a senior engineer reviewing this code for performance bottlenecks” beats “make this better” every time.' },
      { icon: '📈', label: 'Markets', title: 'Separate signal from noise', text: 'One headline is noise. A shift in guidance, capex or hiring is signal. Ask what changed in the next four quarters.' },
      { icon: '⚡', label: 'Shortcut', title: 'Win + V / Cmd + Shift + V', text: 'Windows clipboard history and macOS paste-and-match will save you hundreds of context switches a week.' }
    ];
    var lang = window.DIH_HOME_LANG || 'en';
    var ZH_TIPS = [
      { icon: '💡', label: '生产力', title: '试试两分钟规则', text: '如果一件事两分钟内能做完，现在就做，别加进清单。未来的你会感谢你。' },
      { icon: '🔐', label: '安全', title: '打开通行密钥', text: '通行密钥能防钓鱼，也比密码快。先给邮箱、银行和主要 SaaS 账号启用。' },
      { icon: '🤖', label: 'AI 提示', title: '给模型一个角色', text: '“扮演资深工程师，检查这段代码的性能瓶颈”永远比“把它改好一点”有效。' },
      { icon: '📈', label: '市场', title: '区分信号与噪音', text: '一条标题是噪音。指引、资本开支或招聘的变化才是信号。问问未来四个季度什么变了。' },
      { icon: '⚡', label: '快捷键', title: 'Win + V / Cmd + Shift + V', text: 'Windows 剪贴板历史和 macOS 的粘贴匹配，每周能省下几百次切换。' }
    ];
    if (lang === 'zh') tips = ZH_TIPS;
    var insightWords = {
      en: { label: 'Daily insight · ', copy: 'Copy this insight', aria: 'Copy this insight', toast: 'Insight copied. Share it with your team.' },
      zh: { label: '每日提示 · ', copy: '复制这条提示', aria: '复制这条提示', toast: '提示已复制，可以分享给同事。' },
      ja: { label: '今日のヒント · ', copy: 'このヒントをコピー', aria: 'このヒントをコピー', toast: 'コピーしました。チームに共有できます。' },
      de: { label: 'Tipp des Tages · ', copy: 'Diesen Tipp kopieren', aria: 'Diesen Tipp kopieren', toast: 'Tipp kopiert. Teile ihn mit deinem Team.' },
      ko: { label: '오늘의 팁 · ', copy: '이 팁 복사', aria: '이 팁 복사', toast: '복사했습니다. 팀과 공유해 보세요.' }
    };
    var IW = insightWords[lang] || insightWords.en;

    var day = new Date().toDateString();
    var idx = 0;
    if (store.get('dih_insight_day', '') === day) {
      idx = parseInt(store.get('dih_insight_idx', '0'), 10) || 0;
    } else {
      idx = Math.floor(Math.random() * tips.length);
      store.set('dih_insight_day', day);
      store.set('dih_insight_idx', idx);
    }
    var tip = tips[idx];
    host.innerHTML = '<div class="insight"><div class="insight-icon">' + tip.icon + '</div>' +
      '<div class="insight-body"><div class="insight-label">' + esc(IW.label) + esc(tip.label) + '</div>' +
      '<h3>' + esc(tip.title) + '</h3><p>' + esc(tip.text) + '</p></div>' +
      '<button class="insight-copy" id="insightCopy" title="' + esc(IW.copy) + '" aria-label="' + esc(IW.aria) + '">📋</button></div>';
    var btn = $('#insightCopy');
    if (btn) {
      btn.addEventListener('click', function () {
        var text = tip.title + ' — ' + tip.text;
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () {
          if (window.dihToast) window.dihToast(IW.toast);
          btn.textContent = '✅';
          setTimeout(function () { btn.textContent = '📋'; }, 1800);
        });
      });
    }
  }

  /* Give each visit a different reading order, without hiding any card. */
  function shuffleGallery() {
    var grid = document.querySelector('.dih-gallery-grid');
    if (!grid || grid.children.length < 4) return;
    var cards = Array.prototype.slice.call(grid.children);
    for (var i = cards.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = cards[i]; cards[i] = cards[j]; cards[j] = t;
    }
    cards.forEach(function (card) { grid.appendChild(card); });
  }

  /* --------------------------------------------------------- resume reading */
  function initResume() {
    var card = $('#resumeCard');
    if (!card) return;
    var last = null;
    try { last = JSON.parse(store.get('dih_last_read', 'null')); } catch (e) {}
    if (!last || !last.u) return;
    var title = $('#resumeTitle');
    var link = $('#resumeLink');
    var img = card.querySelector('img');
    if (title) title.textContent = last.t || 'Continue reading';
    if (link) link.href = last.u;
    if (img && last.i) img.src = last.i;
    card.classList.add('show');
    $$('.article-card[data-resume-title]').forEach(function (a) {
      a.addEventListener('click', function () {
        var im = a.querySelector('img');
        store.set('dih_last_read', JSON.stringify({
          u: a.getAttribute('href'),
          t: a.getAttribute('data-resume-title'),
          i: im ? im.getAttribute('src') : ''
        }));
      });
    });
  }

  /* --------------------------------------------------------------- bootstrap */
  document.addEventListener('DOMContentLoaded', function () {
    shuffleGallery();
    dailyInsight();
    document.addEventListener('dih:langchange', dailyInsight);
    initResume();
    loadMarkets();
  loadWorldNews();

    /* The homepage covers its own ad slot once, after layout settles. */
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  });
})();
