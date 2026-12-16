/* Digital Infohub — live headlines, one desk at a time.
 *
 * Each [data-news-feed] names its desk with data-news-vertical. Technology
 * headlines never leak into the world, science, business or culture desks:
 * they fetch from different publishers and render into different boards.
 *
 * Feeds go through rss2json (the same public fallback the site has used for
 * years). Results are cached per desk in localStorage for ten minutes so a
 * visitor moving between the homepage and /news does not refetch everything.
 * Every desk has an honest empty state with a link to the publisher.
 */
(function () {
  'use strict';

  var boards = Array.prototype.slice.call(document.querySelectorAll('[data-news-feed]'));
  if (!boards.length) return;
  var inFeedAd = document.querySelector('.dih-ad-block[data-dih-ad="in_feed"]:not([data-dih-ad-zone])');

  var statusNodes = Array.prototype.slice.call(document.querySelectorAll('[data-news-status]'));
  var updatedNodes = Array.prototype.slice.call(document.querySelectorAll('[data-news-updated]'));
  var freshNodes = Array.prototype.slice.call(document.querySelectorAll('[data-fresh-time]'));
  var refreshButtons = Array.prototype.slice.call(document.querySelectorAll('[data-news-refresh]'));
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-news-filter]'));
  var currentFilter = 'all';
  var cacheVersion = 'dih_news_v5_';
  var maxAge = 10 * 60 * 1000;

  var FALLBACK_TECH = [
    {
      title: 'AI agents meet the next market catalysts',
      link: '/post/ai-agent-economy-october-catalysts',
      summary: 'What changes when agents move from demos into real workflows — and what investors are watching next.',
      date: new Date().toISOString(),
      category: 'ai',
      source: 'Digital Infohub'
    },
    {
      title: 'The AI hardware race is moving beyond the cloud',
      link: '/post/ai-hardware-race-sept-2026',
      summary: 'On-device inference changes the cost curve, the privacy story and the product design.',
      date: new Date().toISOString(),
      category: 'hardware',
      source: 'Digital Infohub'
    },
    {
      title: 'Security is becoming an identity problem',
      link: '/cybersecurity',
      summary: 'Most breaches start with a stolen session or a weak credential, not a broken firewall.',
      date: new Date().toISOString(),
      category: 'security',
      source: 'Digital Infohub'
    },
    {
      title: 'Quantum computing: the breakthroughs that matter',
      link: '/quantumcomputing',
      summary: 'A clear guide to qubits, error correction and the encryption migration to plan for.',
      date: new Date().toISOString(),
      category: 'hardware',
      source: 'Digital Infohub'
    }
  ];

  /* Desk definitions. `home` is the publisher page used by the empty state. */
  var DESKS = {
    tech: {
      label: 'Technology',
      home: '/news',
      homeLabel: 'the news desk',
      feeds: [{ url: 'https://techcrunch.com/feed/', source: 'TechCrunch' }],
      fallback: FALLBACK_TECH
    },
    world: {
      label: 'World',
      home: 'https://www.bbc.co.uk/news/world',
      homeLabel: 'BBC World',
      feeds: [
        { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', source: 'BBC World' },
        { url: 'https://www.theguardian.com/world/rss', source: 'The Guardian' }
      ]
    },
    science: {
      label: 'Science',
      home: 'https://www.bbc.co.uk/news/science_and_environment',
      homeLabel: 'BBC Science',
      feeds: [
        { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', source: 'BBC Science' }
      ]
    },
    business: {
      label: 'Business',
      home: 'https://www.bbc.co.uk/news/business',
      homeLabel: 'BBC Business',
      feeds: [
        { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', source: 'BBC Business' }
      ]
    },
    culture: {
      label: 'Culture',
      home: 'https://www.bbc.co.uk/news/entertainment_and_arts',
      homeLabel: 'BBC Culture',
      feeds: [
        { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', source: 'BBC Culture' }
      ]
    }
  };

  var state = {};

  function deskFor(board) {
    var key = board.getAttribute('data-news-vertical') || 'tech';
    return DESKS[key] ? key : 'tech';
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function stripHtml(value) {
    return String(value || '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function classify(item) {
    var haystack = (String(item.title || '') + ' ' + String(item.summary || '') + ' ' + String(item.category || '')).toLowerCase();
    /* Security before AI: a breach story that mentions a model is still a
       security story. Unmatched items get their own bucket instead of being
       mislabelled as startups. */
    if (/\b(security|cyber|hack|breach|malware|ransomware|vulnerab|privacy)\b/.test(haystack)) return 'security';
    if (/\b(ai|artificial intelligence|model|openai|anthropic|llm|agent|robot)\b/.test(haystack)) return 'ai';
    if (/\b(chip|semiconductor|hardware|device|phone|laptop|apple|nvidia|amd|intel|gpu)\b/.test(haystack)) return 'hardware';
    if (/\b(startup|funding|raises|venture|seed|series [a-c]|acquisition|ipo)\b/.test(haystack)) return 'startups';
    if (/\b(market|stock|crypto|bitcoin|nasdaq|investor|shares)\b/.test(haystack)) return 'markets';
    return 'general';
  }

  function published(value) {
    var date = value ? new Date(value) : null;
    if (!date || isNaN(date.getTime())) return '';
    try {
      return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return date.toISOString().slice(0, 10);
    }
  }

  function stamp() {
    var now = new Date();
    var time = '';
    try {
      time = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    } catch (e) {}
    return 'Updated just now' + (time ? ' · ' + time : '');
  }

  function setStatus(board, text) {
    var scope = board.closest('section') || board.parentNode;
    var node = scope ? scope.querySelector('[data-news-status]') : null;
    if (node) node.textContent = text;
  }

  function setUpdated(text) {
    updatedNodes.forEach(function (node) { node.textContent = text; });
    freshNodes.forEach(function (node) {
      node.textContent = 'just now' + (text.indexOf('·') !== -1 ? ' · ' + text.split('·').pop().trim() : '');
    });
  }

  function card(item, deskKey) {
    var desk = DESKS[deskKey];
    var category = deskKey === 'tech' ? (item.category || classify(item)) : desk.label.toLowerCase();
    var categoryLabel = category === 'general' ? 'Tech' : category;
    var link = String(item.link || '');
    var external = /^https?:\/\//i.test(link);
    var href = external || /^\//.test(link) ? link : '/news';
    var source = item.source || (external ? 'External' : 'Digital Infohub');
    var image = String(item.image || '');
    var date = item.date ? new Date(item.date) : null;
    var dateLabel = external && date && !isNaN(date.getTime())
      ? '<time datetime="' + esc(date.toISOString()) + '">' + esc(published(item.date)) + '</time>'
      : 'Digital Infohub';
    var digi = '/digi?q=' + encodeURIComponent('Explain this news story in plain English: ' + item.title) +
      '&page=/news&title=' + encodeURIComponent(item.title);
    var media = image
      ? '<div class="dih-news-card-media"><img src="' + esc(image) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>'
      : '<div class="dih-news-card-media is-placeholder" aria-hidden="true"><span>' + esc(categoryLabel) + '</span></div>';
    return '<article class="dih-news-card-wrap">' +
      '<a class="dih-news-card" href="' + esc(href) + '"' +
      (external ? ' target="_blank" rel="noopener noreferrer" aria-label="' + esc(item.title) + ' — read the full story at ' + esc(source) + ' (opens in a new tab)"' : '') +
      ' data-news-cat="' + esc(category) + '">' +
      '<div class="dih-news-card-top"><span class="dih-news-card-tag">' + esc(categoryLabel) + '</span>' +
      '<span class="dih-news-card-source">' + esc(source) + (external ? ' · excerpt' : '') + '</span></div>' +
      media +
      '<h3>' + esc(item.title) + '</h3>' +
      '<p title="Publisher excerpt from ' + esc(source) + '. Read the full story at the publisher.">' + esc(String(item.summary || '').slice(0, 190)) + (String(item.summary || '').length > 190 ? '…' : '') + '</p>' +
      '<div class="dih-news-card-foot"><span>' + dateLabel + '</span>' +
      '<span class="dih-news-card-arrow">Read →</span></div>' +
      '</a>' +
      '<a class="dih-news-digi" href="' + esc(digi) + '" aria-label="Ask Digi to explain: ' + esc(item.title) + '">✨ Ask Digi</a>' +
      '</article>';
  }

  function emptyState(deskKey) {
    var desk = DESKS[deskKey];
    return '<p class="dih-news-empty">The live ' + esc(desk.label.toLowerCase()) +
      ' feed is not answering right now. <a href="' + esc(desk.home) + '"' +
      (/^https?:/i.test(desk.home) ? ' target="_blank" rel="noopener noreferrer"' : '') +
      '>Open ' + esc(desk.homeLabel) + ' →</a></p>';
  }

  function filterEmpty() {
    return '<p class="dih-news-empty">No technology stories match this filter right now. ' +
      '<button type="button" class="dih-news-clear" data-news-clear>Show all technology stories</button></p>';
  }

  function itemsFor(deskKey, limit) {
    var items = state[deskKey] && state[deskKey].items ? state[deskKey].items : [];
    if (deskKey === 'tech' && currentFilter !== 'all') {
      items = items.filter(function (item) {
        return (item.category || classify(item)) === currentFilter;
      });
    }
    return items.slice(0, limit);
  }

  function updateTabs() {
    var items = state.tech && state.tech.items ? state.tech.items : [];
    if (!items.length) return;
    var counts = { all: items.length };
    items.forEach(function (item) {
      var category = item.category || classify(item);
      counts[category] = (counts[category] || 0) + 1;
    });
    if (currentFilter !== 'all' && !counts[currentFilter]) currentFilter = 'all';
    tabs.forEach(function (tab) {
      var filter = tab.getAttribute('data-news-filter');
      tab.hidden = filter !== 'all' && !counts[filter];
      var active = filter === currentFilter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function render() {
    boards.forEach(function (board) {
      var deskKey = deskFor(board);
      var limit = parseInt(board.getAttribute('data-news-limit') || '8', 10) || 8;
      var all = state[deskKey] && state[deskKey].items ? state[deskKey].items : [];
      var shown = itemsFor(deskKey, limit);
      if (shown.length) {
        board.innerHTML = shown.map(function (item) { return card(item, deskKey); }).join('');
        if (deskKey === 'tech' && inFeedAd) {
          var cards = board.children;
          if (cards.length > 2) board.insertBefore(inFeedAd, cards[2]);
          else board.appendChild(inFeedAd);
        }
      } else if (all.length && deskKey === 'tech' && currentFilter !== 'all') {
        board.innerHTML = filterEmpty();
      } else {
        board.innerHTML = emptyState(deskKey);
      }
      board.setAttribute('aria-busy', 'false');
      board.classList.toggle('is-compact', board.getAttribute('data-news-limit') === '4');
    });
    var clear = document.querySelector('[data-news-clear]');
    if (clear) clear.addEventListener('click', function () { setFilter('all'); });
  }

  function setFilter(filter) {
    currentFilter = filter || 'all';
    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-news-filter') === currentFilter;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    render();
    updateStatuses();
  }

  function normalizeRss2Json(data, source, deskKey) {
    var items = (data && data.items) || [];
    return items.map(function (item) {
      var raw = String(item.content || item.description || '');
      var imgMatch = raw.match(/<img[^>]+src=["']([^"']+)["']/i);
      return {
        title: stripHtml(item.title),
        link: String(item.link || ''),
        summary: stripHtml(raw).slice(0, 240),
        image: String(item.thumbnail || (item.enclosure && item.enclosure.link) || (imgMatch ? imgMatch[1] : '')),
        date: item.pubDate || item.isoDate || '',
        category: deskKey === 'tech' ? classify({ title: item.title, summary: item.description, category: item.categories }) : deskKey,
        source: source
      };
    }).filter(function (item) { return item.title && item.link; });
  }

  function dedupe(items) {
    var seen = {};
    return items.filter(function (item) {
      var key = String(item.title || '').toLowerCase().replace(/\s+/g, ' ');
      if (!key || seen[key]) return false;
      seen[key] = true;
      return true;
    });
  }

  function sortByDate(items) {
    return items.slice().sort(function (a, b) {
      return (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
    });
  }

  function readCache(deskKey) {
    try {
      var raw = localStorage.getItem(cacheVersion + deskKey);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !parsed.t || !Array.isArray(parsed.items)) return null;
      if (Date.now() - parsed.t > maxAge) return null;
      return parsed.items;
    } catch (e) { return null; }
  }

  function writeCache(deskKey, items) {
    try {
      localStorage.setItem(cacheVersion + deskKey, JSON.stringify({ t: Date.now(), items: items }));
    } catch (e) {}
  }

  function fetchDesk(deskKey) {
    var desk = DESKS[deskKey];
    return Promise.all(desk.feeds.map(function (feed) {
      return fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent(feed.url))
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) { return normalizeRss2Json(data, feed.source, deskKey).slice(0, 8); })
        .catch(function () { return []; });
    })).then(function (groups) {
      var merged = [];
      groups.forEach(function (items) { merged = merged.concat(items); });
      merged = sortByDate(dedupe(merged)).slice(0, 20);
      return merged;
    });
  }

  function loadDesk(deskKey, force) {
    if (!force) {
      var cached = readCache(deskKey);
      if (cached && cached.length) {
        state[deskKey] = { items: cached };
        return Promise.resolve(cached);
      }
    }
    return fetchDesk(deskKey).then(function (items) {
      if (items.length) {
        state[deskKey] = { items: items };
        writeCache(deskKey, items);
        return items;
      }
      var fallback = DESKS[deskKey].fallback || [];
      state[deskKey] = { items: fallback, fallback: true };
      return fallback;
    });
  }

  function updateStatuses() {
    boards.forEach(function (board) {
      var deskKey = deskFor(board);
      var total = state[deskKey] && state[deskKey].items ? state[deskKey].items.length : 0;
      var limit = parseInt(board.getAttribute('data-news-limit') || '8', 10) || 8;
      var shown = itemsFor(deskKey, limit).length;
      var name = DESKS[deskKey].label.toLowerCase();
      var fallback = !!(state[deskKey] && state[deskKey].fallback);
      if (!total) {
        setStatus(board, 'Live feed unavailable right now.');
      } else if (fallback) {
        setStatus(board, 'Live feed unavailable — showing saved Digital Infohub stories.');
      } else if (!shown && deskKey === 'tech' && currentFilter !== 'all') {
        setStatus(board, 'No ' + name + ' stories match this filter · ' + total + ' available');
      } else {
        var sources = DESKS[deskKey].feeds.map(function (feed) { return feed.source; });
        var countLabel = shown < total ? 'Showing ' + shown + ' of ' + total : 'Showing ' + shown;
        setStatus(board, countLabel + ' live ' + name + ' headlines · ' + sources.join(', '));
      }
    });
    setUpdated(stamp());
  }


  function updateDigiLink() {
    var link = document.querySelector('[data-news-digi]');
    if (!link) return;
    var pick = null;
    ['world', 'tech', 'science', 'business', 'culture'].some(function (key) {
      var items = state[key] && state[key].items;
      if (items && items.length) { pick = items[0]; return true; }
      return false;
    });
    if (!pick || !pick.title) return;
    var q = 'Explain this news story in plain English: ' + pick.title;
    link.href = '/digi?q=' + encodeURIComponent(q) + '&page=/news&title=' + encodeURIComponent(pick.title);
    link.setAttribute('aria-label', 'Ask Digi to explain: ' + pick.title);
  }

  function load(force) {
    boards.forEach(function (board) { board.setAttribute('aria-busy', 'true'); });
    statusNodes.forEach(function (node) { node.textContent = 'Loading live headlines…'; });

    var keys = [];
    boards.forEach(function (board) {
      var key = deskFor(board);
      if (keys.indexOf(key) === -1) keys.push(key);
    });

    return Promise.all(keys.map(function (key) { return loadDesk(key, force); })).then(function () {
      updateTabs();
      render();
      updateStatuses();
      updateDigiLink();
    }).catch(function () {
      updateTabs();
      render();
      updateStatuses();
      updateDigiLink();
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setFilter(tab.getAttribute('data-news-filter'));
    });
  });

  refreshButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      button.classList.add('is-spinning');
      load(true).finally(function () {
        setTimeout(function () { button.classList.remove('is-spinning'); }, 450);
      });
    });
  });

  load(false);
  setInterval(function () {
    if (Object.keys(state).length) render();
  }, 60000);
})();
