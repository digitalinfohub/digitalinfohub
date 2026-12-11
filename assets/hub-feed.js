/* Digital Infohub — personalized discovery feed.
   Ranks the registry in assets/hub-data.js entirely in the browser:
     +5  item category is one of the shelves you picked
     +3  per interest tag you picked that the item carries
     +2  feed-mix nudge (more tools / more guides)
     +/- your "more like this" / "show less" weights per tag
   Then interleaves formats so you never get ten calculators or ten news
   articles in a row, and mixes in ~18% wildcards from outside your shelves. */
(function () {
  'use strict';

  var DATA = window.DIH_HUB_DATA || { items: [], boxes: [], interests: [], categories: {} };
  var PREFS = window.DIH_HUB_PREFS;
  var L = window.DIH_HUB_LANG;
  function T(key, vars) { return L ? L.t(key, vars) : key; }
  function Llabel(kind, id, fallback) { return L && L.label ? L.label(kind, id, fallback) : fallback; }
  var ACTION_KEY = {
    'Open Tool': 'open', 'Launch Studio': 'launch', 'Open Desk': 'desk', 'Track Markets': 'markets',
    'Read 3-Min Guide': 'read', 'Play Now': 'play', 'Enter VR': 'vr', 'Read Briefing': 'briefing'
  };
  var PAGE = 12;
  var WILDCARD_RATE = 0.18;

  var state = {
    filter: 'foryou',
    limit: PAGE,
    profile: PREFS ? PREFS.get() : { name: '', categories: [], interests: [], mix: 'balanced', pins: [], feedback: {} }
  };

  var els = {};

  /* ------------------------------------------------------------------ helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function interestsOf(profile) {
    return (profile.interests || []).map(function (id) {
      return DATA.interests.filter(function (i) { return i.id === id; })[0];
    }).filter(Boolean);
  }
  function boxesOf(profile) {
    return (profile.categories || []).map(function (id) {
      return DATA.boxes.filter(function (b) { return b.id === id; })[0];
    }).filter(Boolean);
  }
  function categoryLabel(id) {
    var c = DATA.categories[id];
    return Llabel('cats', id, c ? c.label : id);
  }
  function actionLabel(item) {
    var key = ACTION_KEY[item.actionLabel];
    return key ? Llabel('actions', key, item.actionLabel) : item.actionLabel;
  }
  function boxFor(item) {
    return DATA.boxes.filter(function (b) { return b.match.indexOf(item.category) > -1; })[0];
  }
  function selectedShelves(profile) {
    var ids = [];
    boxesOf(profile).forEach(function (b) { ids = ids.concat(b.match); });
    return ids;
  }

  /* ------------------------------------------------------------------- scoring */
  /* The language chosen in the header is a ranking signal: translated chrome
     should come with content that suits the reader. Right now the only
     language-specific shelf is the Japan desk (Japanese calculators, résumé,
     invoice and travel tools), so it leads for Japanese readers and steps
     back for everyone else instead of filling the first row. */
  function activeLang() {
    /* English-only pages rank in English even if the visitor chose Japanese on
       the hub home: the feed there is not translated, so a Japanese ranking
       would only look like a bug. */
    if (window.DIH_LANG_SCOPE !== 'full') return 'en';
    return (window.DIH_LANG && window.DIH_LANG.lang && window.DIH_LANG.lang()) || 'en';
  }

  function isJapanDesk(item) {
    return item.category === 'japan' || (item.tags || []).indexOf('japan') > -1;
  }

  function score(item, profile) {
    var s = 0;
    var shelves = selectedShelves(profile);
    if (isJapanDesk(item)) s += activeLang() === 'ja' ? 4 : -3;
    if (shelves.indexOf(item.category) > -1) s += 5;
    (item.tags || []).forEach(function (tag) {
      if ((profile.interests || []).indexOf(tag) > -1) s += 3;
      var w = (profile.feedback || {})[tag];
      if (typeof w === 'number') s += Math.max(-6, Math.min(6, w)) * 1.5;
    });
    if (profile.mix === 'tools' && ['utility', 'creative', 'dev', 'japan'].indexOf(item.category) > -1) s += 2;
    if (profile.mix === 'guides' && ['guide', 'news', 'markets'].indexOf(item.category) > -1) s += 2;
    return s;
  }

  function explain(item, profile, isWildcard) {
    if (isWildcard) return { text: T('wildcard'), wildcard: true };
    var pin = (profile.pins || []).filter(function (p) { return p.url === item.url; })[0];
    if (pin) return { text: T('whyPinned'), wildcard: false };
    var shelf = boxFor(item);
    if (shelf && (profile.categories || []).indexOf(shelf.id) > -1) {
      return { text: T('whyShelf', { x: Llabel('boxes', shelf.id, shelf.label) }), wildcard: false };
    }
    for (var i = 0; i < (item.tags || []).length; i++) {
      var tag = DATA.interests.filter(function (t) { return t.id === item.tags[i]; })[0];
      if (tag && (profile.interests || []).indexOf(tag.id) > -1) {
        return { text: T('whyInterest', { x: Llabel('interests', tag.id, tag.label) }), wildcard: false };
      }
    }
    if (profile.mix === 'tools' && ['utility', 'creative', 'dev'].indexOf(item.category) > -1) {
      return { text: T('whyToolsMix'), wildcard: false };
    }
    if (profile.mix === 'guides' && ['guide', 'news', 'markets'].indexOf(item.category) > -1) {
      return { text: T('whyGuidesMix'), wildcard: false };
    }
    return { text: T('whyPopular', { x: categoryLabel(item.category).toLowerCase() }), wildcard: false };
  }

  /* ---------------------------------------------------------------- selection */
  function ranked(profile) {
    return DATA.items.map(function (item) {
      return { item: item, score: score(item, profile) };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.item.title.localeCompare(b.item.title);
    }).map(function (x) { return x.item; });
  }

  /* Highest available score whose category differs from the last two picks. */
  function interleave(items) {
    var remaining = items.slice();
    var out = [];
    var recent = [];
    while (remaining.length) {
      var pick = -1;
      for (var i = 0; i < remaining.length; i++) {
        if (recent.indexOf(remaining[i].category) === -1) { pick = i; break; }
      }
      if (pick === -1) pick = 0;
      var item = remaining.splice(pick, 1)[0];
      out.push(item);
      recent.push(item.category);
      if (recent.length > 2) recent.shift();
    }
    return out;
  }

  function seedWildcards(base, profile, count) {
    var chosen = selectedShelves(profile);
    var pool = DATA.items.filter(function (item) {
      return chosen.indexOf(item.category) === -1 && score(item, profile) <= 0;
    });
    if (!pool.length) return [];
    var picked = [];
    var step = Math.max(1, Math.floor(pool.length / Math.max(1, count)));
    for (var i = 0; i < count && i * step < pool.length; i++) picked.push(pool[i * step]);
    return picked;
  }

  function communityPosts() {
    var C = window.DIH_COMMUNITY;
    if (!C || !C.feedPosts) return [];
    try { return C.feedPosts() || []; } catch (e) { return []; }
  }

  function buildFeed(profile) {
    var items;
    if (state.filter === 'community') { return []; }
    if (state.filter === 'hub') {
      /* Everything the hub publishes, deliberately mixed, not personalised. */
      items = interleave(DATA.items.slice().sort(function (a, b) { return a.title.localeCompare(b.title); }));
      return items.map(function (item) { return { item: item, why: { text: '', wildcard: false } }; });
    }
    var FILTER_CATS = {
      tools: ['software'],
      guides: ['guides'],
      games: ['games', 'vr'],
      news: ['markets', 'news', 'blog']
    };
    var filterCats = FILTER_CATS[state.filter] || null;

    var pool = filterCats ? DATA.items.filter(function (i) { return filterCats.indexOf(i.category) > -1; }) : DATA.items;
    var sorted = ranked(profile).filter(function (i) { return pool.indexOf(i) > -1; });
    var mixed = filterCats ? sorted : interleave(sorted);

    var cards = mixed.map(function (item) {
      return { item: item, why: explain(item, profile, false) };
    });

    if (filterCats) return cards;

    /* Personalised "For You": interleave, then swap ~18% of the visible
       window for wildcards from outside the chosen shelves. */
    cards = cards.slice(0, state.limit);
    var wildCount = Math.max(1, Math.round(state.limit * WILDCARD_RATE));
    var wilds = seedWildcards(mixed, profile, wildCount);
    var step = Math.max(3, Math.floor(cards.length / Math.max(1, wilds.length)));
    wilds.forEach(function (item, i) {
      var at = Math.min(cards.length - 1, (i + 1) * step);
      if (at < 0) return;
      cards[at] = { item: item, why: explain(item, profile, true) };
    });
    /* Community posts join the same stream, clearly badged, at most two per
       screenful so the shelves still lead. */
    var posts = communityPosts();
    if (posts.length) {
      var slots = [3, Math.min(cards.length - 1, 9)];
      posts.slice(0, 2).forEach(function (post, i) {
        var at = slots[i];
        if (at != null && at >= 0 && at < cards.length) cards.splice(at, 0, { community: true, post: post });
      });
    }
    return cards;
  }

  /* ------------------------------------------------------------------- render */
  function pinIndex(profile) {
    var map = {};
    (profile.pins || []).forEach(function (p) { map[p.url] = p; });
    return map;
  }

  function communityCardHTML(post) {
    /* The card, its view count, its reply thread and its delete button live in
       assets/community.js so every surface renders one implementation. */
    var C = window.DIH_COMMUNITY;
    return C && C.cardHTML ? C.cardHTML(post) : '';
  }

  function cardHTML(card, profile, pinned) {
    if (card.community) return communityCardHTML(card.post);
    var item = card.item;
    var why = card.why;
    var isPinned = !!pinned[item.url];
    var highlights = (item.highlights || []).slice(0, 3).map(function (h) {
      return '<li>' + esc(h) + '</li>';
    }).join('');
    return '' +
      '<article class="feed-card' + (why.wildcard ? ' is-wildcard' : '') + '" data-id="' + esc(item.id) + '">' +
        '<div class="feed-top">' +
          '<span class="feed-badge" aria-hidden="true">' + item.badge + '</span>' +
          '<div class="feed-meta">' +
            '<span class="feed-cat">' + esc(categoryLabel(item.category)) + '</span>' +
            '<span class="feed-why' + (why.wildcard ? ' is-wildcard' : '') + '">' + esc(why.text) + '</span>' +
          '</div>' +
          '<button type="button" class="feed-pin" data-pin="' + esc(item.id) + '" aria-pressed="' + (isPinned ? 'true' : 'false') + '" title="' + (isPinned ? 'Remove from your toolbox' : 'Save to your toolbox') + '" aria-label="' + (isPinned ? 'Remove from your toolbox' : 'Save to your toolbox') + '">' + (isPinned ? '★' : '☆') + '</button>' +
        '</div>' +
        '<h3><a href="' + esc(item.url) + '">' + esc(item.title) + '</a></h3>' +
        '<p>' + esc(item.description) + '</p>' +
        (highlights ? '<ul class="feed-hl">' + highlights + '</ul>' : '') +
        '<div class="feed-actions">' +
          '<a class="dih-btn dih-btn-primary" href="' + esc(item.url) + '">' + esc(item.actionLabel) + ' <span aria-hidden="true">→</span></a>' +
          '<div class="feed-feedback">' +
            '<button type="button" data-more="' + esc(item.id) + '">More like this</button>' +
            '<button type="button" data-less="' + esc(item.id) + '">Show less</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function renderDock(profile) {
    var dock = els.dock;
    if (!dock) return;
    var pins = profile.pins || [];
    if (!pins.length) { dock.hidden = true; dock.innerHTML = ''; return; }
    dock.hidden = false;
    dock.innerHTML = '' +
      '<div class="feed-strip-label"><b>' + T('dock', 'Your quick dock') + '</b><span>· ' + T('dockHint', 'pinned for one click') + '</span>' +
        '<button type="button" class="dock-clear" data-dock-clear>' + T('clear', 'clear') + '</button></div>' +
      '<div class="feed-strip-items">' + pins.map(function (p) {
        return '<a class="dock-chip" href="' + esc(p.url) + '"><i aria-hidden="true">' + (p.badge || '★') + '</i>' + esc(p.title) + '</a>';
      }).join('') + '</div>';
  }

  function renderRecent() {
    var strip = els.recent;
    if (!strip) return;
    var items = [];
    try { items = JSON.parse(localStorage.getItem('dih_recent') || '[]'); } catch (e) { items = []; }
    items = (Array.isArray(items) ? items : []).slice(0, 4);
    if (!items.length) { strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    strip.innerHTML = '' +
      '<div class="feed-strip-label"><b>' + T('recent', 'Pick up where you left off') + '</b>' +
        '<button type="button" class="dock-clear" data-recent-clear>' + T('clear', 'clear') + '</button></div>' +
      '<div class="feed-strip-items">' + items.map(function (r) {
        return '<a class="dock-chip" href="' + esc(r.url) + '"><i aria-hidden="true">↩</i>' + esc(r.title || r.url) + '</a>';
      }).join('') + '</div>';
  }

  function renderGreeting(profile) {
    var sub = els.sub;
    if (!sub) return;
    var name = (profile.name || '').trim();
    var shelves = boxesOf(profile).length;
    var tags = interestsOf(profile).length;
    var text = '';
    if (name) text += T('greetHi', { name: name });
    if (shelves) text += T(shelves === 1 ? 'greetShelf1' : 'greetShelf', { n: shelves });
    if (tags) text += T(tags === 1 ? 'greetAnd1' : 'greetAnd', { n: tags });
    /* The mix sentence only makes sense once there is a mix to describe. */
    if (shelves || tags) {
      text += profile.mix === 'tools' ? T('mixToolsEnd') : profile.mix === 'guides' ? T('mixGuidesEnd') : T('mixBalancedEnd');
    }
    if (name || shelves || tags) text += T('greetTail');
    else text = T('feedSub');
    sub.textContent = text;
    var title = els.title;
    if (title) {
      title.innerHTML = name ? esc(name) + '’s hub, <em>' + T('feedKicker') + '</em>' : T('feedTitle');
    }
  }

  function renderFilters(profile) {
    if (!els.filters) return;
    /* Six tabs, one stream: the algorithmic mix, then the four content
       families and the community. */
    var filters = [
      ['foryou', T('fForyou')],
      ['tools', 'Free tools'],
      ['guides', 'Tech guides'],
      ['games', 'Games & VR'],
      ['news', 'News & markets'],
      ['community', T('fCommunity')]
    ];
    /* Keep the filter nodes stable. Replacing this bar on every profile change
       destroyed the button that opened the dialog, so focus fell back to the
       body when Save closed it. */
    if (!els.filters.querySelector('[data-filter]')) {
      els.filters.innerHTML = '<button type="button" class="feed-pill tune" data-hub-open-algorithm aria-haspopup="dialog" aria-controls="hubAlgorithm">⚙️ ' + T('algoTune') + '</button>' + filters.map(function (f) {
        return '<button type="button" class="feed-pill" data-filter="' + f[0] + '" aria-pressed="false">' + f[1] + '</button>';
      }).join('');
    }
    filters.forEach(function (f) {
      var btn = els.filters.querySelector('[data-filter="' + f[0] + '"]');
      if (!btn) return;
      btn.textContent = f[1];
      btn.setAttribute('aria-pressed', state.filter === f[0] ? 'true' : 'false');
    });
    var tune = els.filters.querySelector('.feed-pill.tune');
    if (tune) tune.textContent = '⚙️ ' + T('algoTune');
  }

  function render() {
    if (!els.list) return;
    state.profile = PREFS ? PREFS.get() : state.profile;
    renderGreeting(state.profile);
    renderFilters(state.profile);
    renderDock(state.profile);
    renderRecent();
    var feed = buildFeed(state.profile);
    var shown = feed.slice(0, state.limit);
    var pinned = pinIndex(state.profile);
    if (state.filter === 'community') {
      var posts = communityPosts();
      els.list.innerHTML = posts.length
        ? posts.map(function (p) { return communityCardHTML(p); }).join('')
        : '<p class="feed-empty">' + T('cEmpty') + '</p>';
      if (els.more) els.more.hidden = true;
      return;
    }
    els.list.innerHTML = shown.length
      ? shown.map(function (card) { return cardHTML(card, state.profile, pinned); }).join('')
      : '<p class="feed-empty">' + T('empty') + '</p>';
    if (els.more) els.more.hidden = feed.length <= shown.length;
  }

  /* ------------------------------------------------------------------ actions */
  function toast(message) {
    var t = document.getElementById('hubToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'hubToast';
      t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:22px;transform:translateX(-50%) translateY(10px);z-index:2600;padding:10px 16px;border-radius:999px;background:rgba(12,18,30,.96);color:#fff;font:600 12px/1.3 Inter,system-ui,sans-serif;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.4);opacity:0;transition:opacity .18s ease,transform .18s ease;pointer-events:none';
      document.body.appendChild(t);
    }
    t.textContent = message;
    requestAnimationFrame(function () {
      t.style.opacity = '1';
      t.style.transform = 'translateX(-50%) translateY(0)';
    });
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.style.opacity = '0';
      t.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2200);
  }

  function itemById(id) {
    return DATA.items.filter(function (i) { return i.id === id; })[0];
  }

  function togglePin(id) {
    if (!PREFS) return;
    var item = itemById(id);
    if (!item) return;
    var profile = PREFS.get();
    var pins = (profile.pins || []).slice();
    var at = pins.map(function (p) { return p.url; }).indexOf(item.url);
    if (at > -1) {
      pins.splice(at, 1);
      PREFS.save({ pins: pins });
      toast('Removed from your quick dock');
    } else {
      if (pins.length >= 6) {
        pins.shift();
        toast('Toolbox full — swapped out the oldest pin');
      } else {
        toast('Pinned to your quick dock');
      }
      pins.push({ id: item.id, title: item.title, url: item.url, badge: item.badge });
      PREFS.save({ pins: pins });
    }
    render();
  }

  function bump(id, dir) {
    if (!PREFS) return;
    var item = itemById(id);
    if (!item) return;
    var profile = PREFS.get();
    var tag = (item.tags || []).filter(function (t) {
      return DATA.interests.some(function (i) { return i.id === t; });
    })[0];
    if (!tag) { toast('This one has no interest tags to tune'); return; }
    var feedback = Object.assign({}, profile.feedback || {});
    feedback[tag] = Math.max(-6, Math.min(6, (feedback[tag] || 0) + dir));
    PREFS.save({ feedback: feedback });
    var label = DATA.interests.filter(function (i) { return i.id === tag; })[0];
    toast((dir > 0 ? 'More ' : 'Less ') + (label ? label.label : tag) + ' — feed updated');
    render();
  }

  /* --------------------------------------------------------------------- boot */
  function init() {
    els.list = $('#feedList');
    if (!els.list) return;
    els.filters = $('#feedFilters');
    els.dock = $('#feedDock');
    els.recent = $('#feedRecent');
    els.more = $('#feedMore');
    els.sub = $('#feedSub');
    els.title = $('#feedTitle');

    if (els.filters) {
      els.filters.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-filter]');
        if (!btn) return;
        var next = btn.getAttribute('data-filter');
        if (next === 'chat') {
          if (window.DIH_COMMUNITY) window.DIH_COMMUNITY.openChat();
          return;
        }
        state.filter = next;
        state.limit = PAGE;
        render();
        var head = $('#homeFeed');
        if (head) head.scrollIntoView({ block: 'start', behavior: 'smooth' });
      });
    }

    document.addEventListener('click', function (e) {
      var pin = e.target.closest('[data-pin]');
      if (pin) { e.preventDefault(); togglePin(pin.getAttribute('data-pin')); return; }
      var more = e.target.closest('[data-more]');
      if (more) { e.preventDefault(); bump(more.getAttribute('data-more'), 1); return; }
      var less = e.target.closest('[data-less]');
      if (less) { e.preventDefault(); bump(less.getAttribute('data-less'), -1); return; }
      if (e.target.closest('[data-dock-clear]')) {
        e.preventDefault();
        PREFS && PREFS.save({ pins: [] });
        render();
        toast('Quick dock cleared');
        return;
      }
      if (e.target.closest('[data-recent-clear]')) {
        e.preventDefault();
        try { localStorage.removeItem('dih_recent'); } catch (err) {}
        renderRecent();
        toast('Recently explored cleared');
        return;
      }
    });

    if (els.more) {
      els.more.addEventListener('click', function () { state.limit += PAGE; render(); });
    }
    if (PREFS && PREFS.onChange) PREFS.onChange(function () { render(); });
    if (L && L.on) L.on(function () { renderFilters(state.profile); renderGreeting(state.profile); render(); });
    document.addEventListener('dih:community', function () { render(); });
    render();
  }

  window.DIH_HUB_FEED = { render: render, state: state };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
