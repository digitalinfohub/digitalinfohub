/* Digital Infohub — the homepage community block.

   Reads the same API as /community/post and /community/chat, so the three
   places always show the same posts and the same lounge. No account, no
   cookies: a public GET, rendered as text only.

   Markup it fills (see index.html #homeCommunity):
     #homeCommPosts  recent posts
     #homeCommChat   newest chat lines across the five rooms
     #homeCommRooms  room shortcuts into /community/chat
     #homeCommTags   topic shortcuts into /community/post

   Posts carry one-tap reactions (👍 🔥 💡). The counts come from the same
   /api/posts response the pages use; a tap posts /api/react with the same
   anonymous token the posting page keeps, so a reaction means the same person
   on both surfaces. Nothing is stored in the browser except that token.
*/
(function () {
  'use strict';

  var CFG = window.DIH_COMMUNITY_CONFIG || {};
  var BASE = /^https?:\/\//.test(CFG.apiBase || '') ? CFG.apiBase.replace(/\/$/, '') : '';
  var POSTS_MS = 60000;
  var CHAT_MS = 25000;
  var ROOMS = [
    { id: 'general', label: 'General', icon: '💬' },
    { id: 'ai-tech', label: 'AI & Tech', icon: '🤖' },
    { id: 'tools-and-workflows', label: 'Tools & Workflows', icon: '🛠️' },
    { id: 'markets', label: 'Markets', icon: '📈' },
    { id: 'games-and-vr', label: 'Games & 3D/VR', icon: '🎮' }
  ];
  var FALLBACK_TAGS = ['TechTips', 'AI', 'Tools', 'Markets', 'Games', 'Question'];

  var postsEl, chatEl, roomsEl, tagsEl;
  var postTimer = null;
  var chatTimer = null;
  var busy = false;

  /* ------------------------------------------------------------------ utils */
  function esc(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function ago(iso) {
    var then = Date.parse(iso);
    if (!then || isNaN(then)) return '';
    var secs = Math.max(0, Math.round((Date.now() - then) / 1000));
    if (secs < 60) return 'now';
    var mins = Math.round(secs / 60);
    if (mins < 60) return mins + 'm';
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + 'h';
    var days = Math.round(hours / 24);
    if (days < 30) return days + 'd';
    return Math.round(days / 30) + 'mo';
  }

  function clip(text, max) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function roomLabel(id) {
    for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i].label;
    return id || 'General';
  }

  function getJSON(path) {
    if (!BASE) return Promise.reject(new Error('no api'));
    /* The token identifies the visitor's taps; without it the server cannot say
       which reactions are already pressed. It is a random local value, not an
       account. */
    var headers = { Accept: 'application/json' };
    var known = token(false);
    if (known) headers['X-DIH-Session'] = known;
    return fetch(BASE + path, { headers: headers, credentials: 'omit' })
      .then(function (res) {
        if (!res.ok) throw new Error('http ' + res.status);
        return res.json();
      });
  }

  var REACTIONS = [
    { kind: 'like', icon: '👍', label: 'Helpful' },
    { kind: 'fire', icon: '🔥', label: 'Fire' },
    { kind: 'idea', icon: '💡', label: 'Idea' }
  ];
  var TOKEN_KEY = 'dih_community_token';
  var lastPosts = [];
  var reacting = {};

  function randomId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* Same key and shape as assets/community-pages.js, so the two surfaces share
     one anonymous identity and the server can mark a tap as already made. */
  function token(create) {
    var value = '';
    try { value = localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{16,128}$/.test(value)) return value;
    /* Reading the feed stays anonymous: only a deliberate tap mints the random
       token the server sees hashed. */
    if (!create) return '';
    value = randomId() + randomId() + randomId();
    try { localStorage.setItem(TOKEN_KEY, value); } catch (e) {}
    return value;
  }

  function postJSON(path, body) {
    if (!BASE) return Promise.reject(new Error('no api'));
    return fetch(BASE + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-DIH-Session': token(true) },
      body: JSON.stringify(body),
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) throw new Error((data && data.error && data.error.message) || ('http ' + res.status));
        return data;
      });
    });
  }

  function reactHTML(post) {
    if (!BASE) return '';
    return '<div class="home-comm-react" role="group" aria-label="React to this post">' +
      REACTIONS.map(function (meta) {
        var on = (post.reacted || []).indexOf(meta.kind) > -1;
        var count = (post.reactions && post.reactions[meta.kind]) || 0;
        return '<button type="button" class="home-comm-react-btn' + (on ? ' is-on' : '') + '"' +
          ' data-react="' + esc(post.id) + ':' + meta.kind + '"' +
          ' aria-pressed="' + (on ? 'true' : 'false') + '"' +
          ' aria-label="' + esc(meta.label) + ', ' + count + (count === 1 ? ' reaction' : ' reactions') + '">' +
          '<span aria-hidden="true">' + meta.icon + '</span><b>' + count + '</b></button>';
      }).join('') + '</div>';
  }

  function paintReact(id, kind, on, count) {
    if (!postsEl) return;
    var card = postsEl.querySelector('[data-post="' + id + '"]');
    var button = card && card.querySelector('[data-react="' + id + ':' + kind + '"]');
    if (!button) return;
    var meta = REACTIONS.filter(function (r) { return r.kind === kind; })[0] || { label: kind };
    button.classList.toggle('is-on', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    button.setAttribute('aria-label', meta.label + ', ' + count + (count === 1 ? ' reaction' : ' reactions'));
    var n = button.querySelector('b');
    if (n) n.textContent = String(count);
  }

  /* Tap first, network second: the button moves at once and is corrected from
     the server's answer, or put back if the request fails. */
  function reactTo(id, kind, button) {
    var post = null;
    for (var i = 0; i < lastPosts.length; i += 1) {
      if (lastPosts[i].id === id) post = lastPosts[i];
    }
    if (!post) return;
    var key = id + ':' + kind;
    if (reacting[key]) return;
    reacting[key] = true;
    var reactions = post.reactions || (post.reactions = { like: 0, fire: 0, idea: 0 });
    var mine = post.reacted || [];
    var on = mine.indexOf(kind) > -1;
    post.reacted = on ? mine.filter(function (k) { return k !== kind; }) : mine.concat(kind);
    reactions[kind] = Math.max(0, (reactions[kind] || 0) + (on ? -1 : 1));
    paintReact(id, kind, post.reacted.indexOf(kind) > -1, reactions[kind]);
    if (button) button.setAttribute('aria-busy', 'true');
    postJSON('/api/react', { postId: id, kind: kind }).then(function (data) {
      if (data && data.counts) {
        post.reactions = data.counts;
        post.reacted = data.reacted || [];
      }
      paintReact(id, kind, (post.reacted || []).indexOf(kind) > -1,
        (post.reactions && post.reactions[kind]) || 0);
    }).catch(function () {
      reactions[kind] = Math.max(0, reactions[kind] + (on ? 1 : -1));
      post.reacted = on
        ? post.reacted.concat(kind)
        : post.reacted.filter(function (k) { return k !== kind; });
      paintReact(id, kind, on, reactions[kind]);
      if (button) button.title = 'Could not save that reaction — try again.';
    }).then(function () {
      if (button) button.removeAttribute('aria-busy');
      delete reacting[key];
    });
  }

  function empty(el, message) {
    el.innerHTML = '<p class="home-comm-empty">' + esc(message) + '</p>';
  }

  /* ------------------------------------------------------------------ posts */
  /* "Test post" rows are people trying the box, not a discussion. They stay in
     the feed on /community/post, but the homepage preview shows real ones. */
  function isPlaceholder(post) {
    return /^test\s*post\b/i.test(String((post && post.body) || '').trim());
  }

  function renderPosts(posts) {
    if (!postsEl) return;
    lastPosts = posts.filter(function (post) { return !isPlaceholder(post); });
    if (!lastPosts.length) {
      empty(postsEl, 'No posts yet. The first one is yours.');
      return;
    }
    postsEl.innerHTML = lastPosts.slice(0, 4).map(function (post) {
      var tags = (post.tags || []).slice(0, 2).map(function (t) {
        return '<span class="home-comm-tag">#' + esc(t) + '</span>';
      }).join('');
      var replies = post.replyCount || 0;
      var views = post.views || 0;
      return '<article class="home-comm-post" data-post="' + esc(post.id) + '">' +
          '<a class="home-comm-link" href="/community/post">' +
            '<span class="home-comm-who">' + esc(post.handle || 'Guest') +
              ' <i>' + esc(ago(post.createdAt)) + '</i>' + tags + '</span>' +
            '<span class="home-comm-body">' + esc(clip(post.body, 180)) + '</span>' +
          '</a>' +
          reactHTML(post) +
          '<span class="home-comm-meta">💬 ' + replies + ' replies · 👁 ' + views + '</span>' +
        '</article>';
    }).join('');
  }

  function countTags(posts) {
    var counts = {};
    posts.forEach(function (post) {
      (post.tags || []).forEach(function (tag) {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    var ranked = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    if (ranked.length < 3) {
      FALLBACK_TAGS.forEach(function (tag) {
        if (ranked.indexOf(tag) < 0) ranked.push(tag);
      });
    }
    return ranked.slice(0, 6);
  }

  function renderTags(posts) {
    if (!tagsEl) return;
    tagsEl.innerHTML = countTags(posts).map(function (tag) {
      return '<a class="home-comm-chip" href="/community/post">#' + esc(tag) + '</a>';
    }).join('');
  }

  function loadPosts() {
    if (!postsEl) return;
    getJSON('/api/posts?limit=8').then(function (data) {
      var posts = (data && data.posts) || [];
      renderPosts(posts);
      renderTags(posts);
    }).catch(function () {
      empty(postsEl, 'The community is not reachable right now. Open the posting page to read it.');
      if (tagsEl) tagsEl.innerHTML = '';
    });
  }

  /* ------------------------------------------------------------------- chat */
  function renderChat(lines) {
    if (!chatEl) return;
    if (!lines.length) {
      empty(chatEl, 'Nobody has spoken yet today. Say hello in the lounge.');
      return;
    }
    chatEl.innerHTML = lines.map(function (msg) {
      return '<a class="home-comm-line" href="/community/chat#' + esc(msg.channel || 'general') + '">' +
          '<span class="home-comm-room">#' + esc(roomLabel(msg.channel)) + '</span>' +
          '<span class="home-comm-who">' + esc(msg.handle || 'Guest') + ' <i>' + esc(ago(msg.createdAt)) + '</i></span>' +
          '<span class="home-comm-body">' + esc(clip(msg.body, 120)) + '</span>' +
        '</a>';
    }).join('');
  }

  function loadChat() {
    if (!chatEl) return;
    Promise.all(ROOMS.map(function (room) {
      return getJSON('/api/chat?channel=' + encodeURIComponent(room.id) + '&limit=2')
        .then(function (data) {
          return ((data && data.messages) || []).map(function (m) {
            return { channel: room.id, handle: m.handle, body: m.body, createdAt: m.createdAt };
          });
        })
        .catch(function () { return []; });
    })).then(function (lists) {
      var merged = [];
      lists.forEach(function (list) { merged = merged.concat(list); });
      merged.sort(function (a, b) {
        return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
      });
      renderChat(merged.slice(0, 4));
    });
  }

  function renderRooms() {
    if (!roomsEl) return;
    roomsEl.innerHTML = ROOMS.map(function (room) {
      return '<a class="home-comm-chip" href="/community/chat#' + esc(room.id) + '">' +
        '<span aria-hidden="true">' + room.icon + '</span> ' + esc(room.label) +
      '</a>';
    }).join('');
  }

  /* ------------------------------------------------------------------- loop */
  function refresh() {
    if (busy) return;
    busy = true;
    loadPosts();
    loadChat();
    setTimeout(function () { busy = false; }, 800);
  }

  function tick(fn, ms) {
    return setInterval(function () {
      if (document.hidden) return;
      fn();
    }, ms);
  }

  function boot() {
    postsEl = document.getElementById('homeCommPosts');
    chatEl = document.getElementById('homeCommChat');
    roomsEl = document.getElementById('homeCommRooms');
    tagsEl = document.getElementById('homeCommTags');
    if (!postsEl && !chatEl) return;

    renderRooms();
    refresh();

    if (postsEl) {
      postsEl.addEventListener('click', function (event) {
        var button = event.target.closest('[data-react]');
        if (!button) return;
        var bits = button.getAttribute('data-react').split(':');
        reactTo(bits[0], bits[1], button);
      });
    }

    postTimer = tick(loadPosts, POSTS_MS);
    chatTimer = tick(loadChat, CHAT_MS);

    /* community.js announces its own posts, replies and messages; show them at
       once instead of waiting for the next poll. */
    document.addEventListener('dih:community', refresh);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) refresh();
    });
    window.addEventListener('pagehide', function () {
      clearInterval(postTimer);
      clearInterval(chatTimer);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
