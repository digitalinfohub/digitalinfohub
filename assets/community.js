/* Digital Infohub — anonymous-first community feed and Hub Lounge chat.

   Two modes, chosen in assets/community-config.js:
     mode: 'remote'  posts, replies and chat go to the shared community API
                     (community-api/worker.js on Freebuff Sites) so every visitor
                     sees the same feed and the same lounge. No account: a random
                     per-browser token is the identity and the server stores only
                     its hash.
     mode: 'local'   everything stays in this browser (IndexedDB + localStorage).
                     Used when there is no API configured, and as the fallback
                     while offline: a post written offline is queued on the
                     device and published when the connection comes back.

   Safety rails, both modes:
     - text is never inserted as HTML; every string goes through esc()
     - links must be a plain https address (no other scheme, no credentials, no
       IP-literal hosts), checked here and again by the server
     - images are re-encoded to WebP on a canvas (which also drops EXIF/GPS)
     - video is MP4/WebM only, checked for duration and size before it is kept
     - 5 posts / hour, 12 replies / hour, 1 chat message / 3 s, 20 / minute per
       session; the server repeats every one of those checks and adds
       per-connection ceilings
     - report and block hide content immediately, per device; three distinct
       reports hide an item for everyone
     - you can delete anything you posted, at any time, from the card itself */
(function () {
  'use strict';

  var CFG = window.DIH_COMMUNITY_CONFIG || { mode: 'local' };
  var L = window.DIH_HUB_LANG;
  function T(k, v) { return L ? L.t(k, v) : k; }

  var K = {
    posts: 'dih_community_posts',
    msgs: 'dih_community_msgs',
    session: 'dih_community_session',
    token: 'dih_community_token',
    pending: 'dih_community_pending',
    blocked: 'dih_community_blocked',
    reported: 'dih_community_reported',
    viewed: 'dih_community_viewed',
    handle: 'hub_handle'
  };
  /* One list, five rooms — shared with /community/chat and the API. */
  var CHANNELS = ['general', 'ai-tech', 'tools-and-workflows', 'markets', 'games-and-vr'];
  var CHANNEL_LABELS = {
    'general': 'General',
    'ai-tech': 'AI & Tech',
    'tools-and-workflows': 'Tools & Workflows',
    'markets': 'Markets',
    'games-and-vr': 'Games & 3D/VR'
  };
  function channelLabel(id) { return CHANNEL_LABELS[id] || id; }
  var TAGS = ['TechTips', 'AI', 'Markets', 'Tools', 'Games', 'CreativeStudio', 'JapanDesk', 'GameDev', 'Showcase', 'Question'];
  var MAX_BODY = 500;
  var MAX_REPLY = 400;
  var MAX_IMAGE_BYTES = 12 * 1024 * 1024;   /* pre-compression ceiling */
  var MAX_VIDEO_BYTES = 18 * 1024 * 1024;
  var MAX_VIDEO_SECONDS = 30;
  var CHAT_POLL_MS = 5000;
  var QUIET_POLL_MS = 15000;
  var FEED_POLL_MS = 60000;

  var state = {
    channel: 'general',
    media: null,
    blocked: [],
    reported: [],
    viewed: [],
    videos: {},
    posts: [],              /* shared posts, newest first */
    replies: {},            /* post id -> replies, oldest first */
    repliesOpen: {},        /* post id -> true when the thread is expanded */
    replyForm: {},          /* post id -> true when the reply box is open */
    msgs: {},               /* room -> messages, oldest first */
    chatLast: {},           /* room -> newest created_at seen, for polling */
    unread: 0,
    chatTimer: null,
    quietTimer: null,
    feedTimer: null,
    noticeTimer: null,
    viewTimer: null
  };

  function remote() {
    return CFG.mode === 'remote' && /^https?:\/\//.test(CFG.apiBase || '');
  }

  /* ------------------------------------------------------------- persistence */
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function randomId(prefix) {
    return (prefix || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function sessionId() {
    var id = '';
    try { id = localStorage.getItem(K.session) || ''; } catch (e) {}
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      try { localStorage.setItem(K.session, id); } catch (e) {}
    }
    return id;
  }
  /* The shared API never sees this token, only its SHA-256. */
  function token() {
    var t = '';
    try { t = localStorage.getItem(K.token) || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{16,128}$/.test(t)) return t;
    t = randomId('') + randomId('') + randomId('');
    try { localStorage.setItem(K.token, t); } catch (e) {}
    return t;
  }
  function handle() {
    var chosen = '';
    try { chosen = (localStorage.getItem(K.handle) || '').trim(); } catch (e) {}
    if (chosen) return chosen;
    var p = window.DIH_HUB_PREFS ? window.DIH_HUB_PREFS.get() : null;
    if (p && p.name) return p.name;
    return 'Guest_' + sessionId().replace(/[^0-9a-z]/gi, '').slice(0, 4);
  }

  /* IndexedDB keeps video blobs out of the 5 MB localStorage budget. */
  function idb() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open('dih-community', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('media'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function idbPut(key, blob) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction('media', 'readwrite');
        tx.objectStore('media').put(blob, key);
        tx.oncomplete = function () { resolve(key); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function idbGet(key) {
    return idb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction('media', 'readonly');
        var r = tx.objectStore('media').get(key);
        r.onsuccess = function () { resolve(r.result || null); };
        r.onerror = function () { resolve(null); };
      });
    });
  }

  /* ------------------------------------------------------------------ links */
  /* Sharing a link is fine; what is refused is anything that can point at a
     destination the reader cannot see, or a non-web scheme. */
  function linkProblem(url) {
    var u;
    try { u = new URL(String(url || '')); } catch (e) { return T('cBad'); }
    if (u.protocol !== 'https:') return T('cBad');
    if (u.username || u.password) return T('cBad');
    var host = u.hostname.toLowerCase();
    if (!host || host.indexOf('.') === -1) return T('cBad');
    if (!/^[a-z0-9.-]+$/.test(host)) return T('cBad');
    if (/^\d+(\.\d+){3}$/.test(host)) return T('cBad');
    return '';
  }
  function rootHost(url) {
    try {
      var u = new URL(url);
      return u.hostname.toLowerCase();
    } catch (e) { return ''; }
  }

  /* ------------------------------------------------------------ media intake */
  function prepareMedia(file, done) {
    if (!file) return done('');
    if (/^image\//.test(file.type)) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return done(T('cWrongType'));
      if (file.size > MAX_IMAGE_BYTES) return done(T('cTooBig'));
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        try {
          var max = 1280;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement('canvas');
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          /* Re-encoding through canvas writes a clean file: no EXIF, no GPS. */
          var webp = c.toDataURL('image/webp', 0.72);
          URL.revokeObjectURL(url);
          state.media = { type: 'image', data: webp };
          done('');
        } catch (e) { URL.revokeObjectURL(url); done(T('cWrongType')); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); done(T('cWrongType')); };
      img.src = url;
      return;
    }
    if (/^video\//.test(file.type)) {
      if (!/^video\/(mp4|webm)$/.test(file.type)) return done(T('cWrongType'));
      if (file.size > MAX_VIDEO_BYTES) return done(T('cTooBig'));
      var v = document.createElement('video');
      var vurl = URL.createObjectURL(file);
      v.preload = 'metadata';
      v.onloadedmetadata = function () {
        var seconds = v.duration || 0;
        URL.revokeObjectURL(vurl);
        if (!isFinite(seconds) || seconds > MAX_VIDEO_SECONDS + 0.5) return done(T('cVideoLong'));
        state.media = { type: 'video', blob: file };
        done('');
      };
      v.onerror = function () { URL.revokeObjectURL(vurl); done(T('cWrongType')); };
      v.src = vurl;
      return;
    }
    done(T('cWrongType'));
  }

  /* ---------------------------------------------------------------- transport */
  function api(path, opts) {
    if (!remote()) return Promise.reject(new Error('local mode'));
    opts = opts || {};
    var headers = { 'X-DIH-Session': token() };
    var body;
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }
    return fetch(CFG.apiBase.replace(/\/$/, '') + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: body,
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors'
    }).then(function (r) {
      return r.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) {}
        if (!r.ok) {
          var err = new Error((data && data.error && data.error.message) || ('HTTP ' + r.status));
          err.status = r.status;
          err.code = (data && data.error && data.error.code) || '';
          throw err;
        }
        return data;
      });
    });
  }

  function dataUrlBytes(dataUrl) {
    var base64 = String(dataUrl).split(',')[1] || '';
    var binary = atob(base64);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function uploadMedia(media) {
    if (!remote()) return Promise.resolve(null);
    var body, type;
    if (media.type === 'image') {
      body = dataUrlBytes(media.data);
      type = 'image/webp';
    } else {
      body = media.blob;
      type = /webm/.test(media.blob.type) ? 'video/webm' : 'video/mp4';
    }
    return fetch(CFG.apiBase.replace(/\/$/, '') + '/api/media', {
      method: 'POST',
      headers: { 'X-DIH-Session': token(), 'Content-Type': type },
      body: body,
      mode: 'cors'
    }).then(function (r) {
      return r.json().catch(function () { return null; }).then(function (data) {
        if (!r.ok) {
          var err = new Error((data && data.error && data.error.message) || ('upload ' + r.status));
          err.status = r.status;
          throw err;
        }
        return data;
      });
    });
  }

  /* ------------------------------------------------------------------ shaping */
  function toCard(post) {
    return {
      id: post.id,
      body: post.body,
      handle: post.handle,
      createdAt: post.createdAt,
      mediaType: post.mediaType || null,
      mediaUrl: post.mediaUrl || '',
      link: post.link || null,
      tags: post.tags || [],
      views: Number(post.views || 0),
      replyCount: Number(post.replyCount || 0),
      parentId: post.parentId || null,
      mine: !!post.mine,
      local: false
    };
  }
  function decorate(post) {
    var mediaUrl = post.mediaUrl || (post.mediaKey ? state.videos[post.mediaKey] : '') || post.mediaData || '';
    return {
      id: post.id,
      body: post.body,
      handle: post.handle,
      createdAt: post.createdAt,
      timeLabel: timeAgo(post.createdAt),
      mediaUrl: mediaUrl,
      mediaType: post.mediaType || null,
      link: post.link || null,
      tags: post.tags || [],
      views: Number(post.views || 0),
      replyCount: Number(post.replyCount || 0),
      parentId: post.parentId || null,
      mine: !!post.mine,
      local: !!post.local,
      pending: !!post.pending
    };
  }

  function pendingItems() { return read(K.pending, []); }

  function refreshPosts() {
    if (!remote()) return Promise.resolve();
    return api('/api/posts?limit=30').then(function (data) {
      if (data && Array.isArray(data.posts)) {
        var open = state.repliesOpen;
        state.posts = data.posts.map(toCard);
        /* Keep any thread the reader already expanded, and its replies. */
        Object.keys(open).forEach(function (id) {
          if (open[id] && !state.replies[id]) loadReplies(id);
        });
        renderAll();
      }
    }).catch(function () {});
  }

  function flushPending() {
    if (!remote()) return Promise.resolve();
    var queue = pendingItems();
    if (!queue.length) return Promise.resolve();
    var keep = [];
    var chain = Promise.resolve();
    queue.forEach(function (item) {
      chain = chain.then(function () {
        var prepared;
        if (item.mediaType === 'video' && item.mediaKey) {
          prepared = idbGet(item.mediaKey).then(function (blob) {
            if (!blob) throw new Error('missing video');
            return uploadMedia({ type: 'video', blob: blob });
          });
        } else if (item.mediaType === 'image' && item.mediaData) {
          prepared = uploadMedia({ type: 'image', data: item.mediaData });
        } else {
          prepared = Promise.resolve(null);
        }
        return prepared.then(function (uploaded) {
          var payload = { body: item.body, link: item.link, tags: item.tags, handle: item.handle };
          if (uploaded && uploaded.key) payload.media = { key: uploaded.key };
          return api('/api/posts', { method: 'POST', body: payload }).then(function (data) {
            if (data && data.post) state.posts.unshift(toCard(data.post));
          });
        }).catch(function () { keep.push(item); });
      });
    });
    return chain.then(function () {
      write(K.pending, keep.slice(0, 5));
      renderAll();
    });
  }

  /* --------------------------------------------------------------- moderation */
  function hiddenSet() { return read(K.blocked, []); }
  function isHidden(item) {
    if (item.hidden) return true;
    if (state.blocked.indexOf(item.session) > -1) return true;
    if (state.reported.indexOf(item.id) > -1) return true;
    return false;
  }
  function findItem(id) {
    var i;
    for (i = 0; i < state.posts.length; i++) if (state.posts[i].id === id) return { item: state.posts[i], type: 'post' };
    var replyPosts = Object.keys(state.replies);
    var r, j;
    for (r = 0; r < replyPosts.length; r++) {
      for (j = 0; j < state.replies[replyPosts[r]].length; j++) {
        if (state.replies[replyPosts[r]][j].id === id) return { item: state.replies[replyPosts[r]][j], type: 'post' };
      }
    }
    var pending = pendingItems();
    for (i = 0; i < pending.length; i++) if (pending[i].id === id) return { item: pending[i], type: 'post' };
    var local = read(K.posts, []);
    for (i = 0; i < local.length; i++) if (local[i].id === id) return { item: local[i], type: 'post' };
    var msgs = state.msgs;
    var rooms = Object.keys(msgs);
    var ch;
    for (ch = 0; ch < rooms.length; ch++) {
      for (j = 0; j < msgs[rooms[ch]].length; j++) {
        if (msgs[rooms[ch]][j].id === id) return { item: msgs[rooms[ch]][j], type: 'message' };
      }
    }
    var stored = read(K.msgs, {});
    var allRooms = Object.keys(stored);
    for (ch = 0; ch < allRooms.length; ch++) {
      for (j = 0; j < stored[allRooms[ch]].length; j++) {
        if (stored[allRooms[ch]][j].id === id) return { item: stored[allRooms[ch]][j], type: 'message' };
      }
    }
    return null;
  }
  function dropLocal(id, type) {
    if (type === 'post') {
      state.posts = state.posts.filter(function (p) { return p.id !== id; });
      write(K.pending, pendingItems().filter(function (p) { return p.id !== id; }));
      write(K.posts, read(K.posts, []).filter(function (p) { return p.id !== id; }));
      Object.keys(state.replies).forEach(function (parent) {
        state.replies[parent] = state.replies[parent].filter(function (p) { return p.id !== id; });
      });
    } else {
      Object.keys(state.msgs).forEach(function (room) {
        state.msgs[room] = state.msgs[room].filter(function (m) { return m.id !== id; });
      });
      var stored = read(K.msgs, {});
      Object.keys(stored).forEach(function (room) {
        stored[room] = stored[room].filter(function (m) { return m.id !== id; });
      });
      write(K.msgs, stored);
    }
  }
  function report(id) {
    var found = findItem(id);
    if (!found) { pushToast(T('cReported')); return; }
    var item = found.item;
    state.reported.push(id);
    write(K.reported, state.reported);
    /* Reporting hides that item. Blocking the author is separate, and never
       applies to your own session: otherwise one mistaken self-report would
       hide everything you ever posted here. */
    if (item.session && item.session !== sessionId() && state.blocked.indexOf(item.session) === -1) {
      state.blocked.push(item.session);
      write(K.blocked, state.blocked);
    }
    dropLocal(id, found.type);
    pushToast(T('cReported'));
    renderAll();

    if (remote()) {
      api('/api/report', {
        method: 'POST',
        body: { targetType: found.type, targetId: id, reason: 'user' }
      }).then(function (data) {
        if (data && data.hidden) {
          dropLocal(id, found.type);
          renderAll();
        }
      }).catch(function () {});
    }
  }

  /* Take your own post, reply or message back. The server checks ownership and
     deletes the media too, so nothing is left behind. */
  function removeItem(id) {
    var found = findItem(id);
    if (!found) return;
    if (typeof window.confirm === 'function' && !window.confirm(T('cDeleteAsk'))) return;
    var finish = function () {
      /* Removing a reply takes one off its parent's counter straight away; the
         server does the same, this just avoids waiting for the next refresh. */
      var parentId = found.item && found.item.parentId;
      if (found.type === 'post' && parentId) {
        state.posts.forEach(function (p) {
          if (p.id === parentId) p.replyCount = Math.max(0, Number(p.replyCount || 0) - 1);
        });
      }
      dropLocal(id, found.type);
      pushToast(T('cDeleted'));
      renderAll();
    };
    if (!remote() || /^q/.test(id)) { finish(); return; }
    api('/api/remove', { method: 'POST', body: { targetType: found.type, targetId: id } })
      .then(finish, function (err) {
        pushToast(err && err.status === 403 ? T('cNotYours') : T('cOffline'));
      });
  }

  /* ------------------------------------------------------------------ views */
  function viewLabel(n) {
    var v = Number(n) || 0;
    if (v < 1000) return String(v);
    return (Math.round(v / 100) / 10) + 'k';
  }
  /* A view is counted once per browser and post, when the card is actually on
     screen. Reloading cannot inflate it. */
  function markViews() {
    if (!remote()) return;
    var ids = [];
    var cards = document.querySelectorAll('[data-cid]');
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].getAttribute('data-cid');
      if (!id || /^q/.test(id)) continue;
      if (state.viewed.indexOf(id) > -1) continue;
      if (ids.indexOf(id) === -1) ids.push(id);
    }
    if (!ids.length) return;
    ids = ids.slice(0, 12);
    state.viewed = state.viewed.concat(ids).slice(-400);
    write(K.viewed, state.viewed);
    ids.forEach(function (postId) {
      api('/api/view', { method: 'POST', body: { postId: postId } }).then(function (data) {
        if (!data || !data.ok) return;
        state.posts.forEach(function (p) { if (p.id === postId) p.views = data.views; });
        var el = document.querySelector('[data-views="' + postId + '"]');
        if (el) el.textContent = '👁 ' + viewLabel(data.views);
      }).catch(function () {});
    });
  }
  function scheduleViews() {
    if (!remote()) return;
    clearTimeout(state.viewTimer);
    state.viewTimer = setTimeout(markViews, 700);
  }

  /* ----------------------------------------------------------------- posting */
  function canPost() {
    var now = Date.now();
    var times = read('dih_community_post_times', []).filter(function (t) { return now - t < 3600 * 1000; });
    return times.length < 5;
  }
  function markPost() {
    var times = read('dih_community_post_times', []).filter(function (t) { return Date.now() - t < 3600 * 1000; });
    times.push(Date.now());
    write('dih_community_post_times', times);
  }

  function queuePending(draft) {
    var item = {
      id: 'q' + randomId(''),
      body: draft.body,
      link: draft.link || null,
      tags: draft.tags || [],
      handle: handle(),
      createdAt: new Date().toISOString(),
      pending: true
    };
    if (draft.media && draft.media.type === 'image') {
      item.mediaType = 'image';
      item.mediaData = draft.media.data;
    } else if (draft.media && draft.media.type === 'video') {
      item.mediaType = 'video';
      item.mediaKey = 'q' + item.id;
      idbPut(item.mediaKey, draft.media.blob).then(function () { renderAll(); });
    }
    write(K.pending, [item].concat(pendingItems()).slice(0, 5));
    state.media = null;
    renderAll();
  }

  function postError(err, done) {
    if (err && err.status === 429) return done(T('cRatePost'));
    if (err && (err.status === 413 || err.code === 'media')) return done(T('cTooBig'));
    if (err && err.status === 409) return done(T('cDup'));
    if (err && err.status === 401) return done(T('cOffline'));
    if (err && err.status === 400) {
      return done(err.code === 'link' ? T('cBad') : T('cTooLong', { n: MAX_BODY }));
    }
    return null;
  }

  function submitPost(fields, done) {
    var body = String(fields.body || '').trim();
    if (!body) return done(T('cBody'));
    if (body.length > MAX_BODY) return done(T('cTooLong', { n: MAX_BODY }));
    if (!canPost()) return done(T('cRatePost'));
    var link = String(fields.link || '').trim();
    if (link) {
      var problem = linkProblem(link);
      if (problem) return done(problem);
    }
    var tags = (fields.tags || []).filter(function (t) { return TAGS.indexOf(t) > -1; }).slice(0, 3);
    var media = state.media;

    if (remote()) {
      var send = function (uploaded) {
        var payload = { body: body, link: link || null, tags: tags, handle: handle() };
        if (uploaded && uploaded.key) payload.media = { key: uploaded.key };
        api('/api/posts', { method: 'POST', body: payload }).then(function (data) {
          state.media = null;
          if (data && data.post) state.posts.unshift(toCard(data.post));
          markPost();
          renderAll();
          done('', { queued: false });
        }, function (err) {
          if (postError(err, done)) return;
          /* No status means the network failed: keep the post on this device and
             publish it when the connection returns. */
          queuePending({ body: body, link: link, tags: tags, media: media });
          done('', { queued: true });
        });
      };
      if (!media) return send(null);
      uploadMedia(media).then(send, function (err) {
        if (postError(err, done)) return;
        queuePending({ body: body, link: link, tags: tags, media: media });
        done('', { queued: true });
      });
      return;
    }

    var finish = function (mediaUrl) {
      var post = {
        id: 'p' + Date.now().toString(36),
        session: sessionId(),
        handle: handle(),
        body: body,
        link: link || null,
        tags: tags,
        mediaType: media ? media.type : null,
        mediaUrl: mediaUrl || null,
        views: 0,
        replyCount: 0,
        mine: true,
        createdAt: new Date().toISOString(),
        local: true
      };
      if (media && media.type === 'video') {
        idbPut('m' + post.id, media.blob).then(function () {
          post.mediaKey = 'm' + post.id;
          post.mediaUrl = '';
          storeLocalPost(post);
          done('');
        });
      } else {
        storeLocalPost(post);
        done('');
      }
      markPost();
    };
    if (!media) return finish('');
    if (media.type === 'image') return finish(media.data);
    finish('');
  }

  function storeLocalPost(post) {
    var posts = read(K.posts, []);
    posts.unshift(post);
    write(K.posts, posts.slice(0, 40));
    state.media = null;
    document.dispatchEvent(new CustomEvent('dih:community'));
  }

  /* ----------------------------------------------------------------- replies */
  function loadReplies(postId) {
    if (!remote()) {
      var local = read(K.posts, []).filter(function (p) { return p.parentId === postId; });
      state.replies[postId] = local.map(decorate);
      renderAll();
      return Promise.resolve();
    }
    return api('/api/replies?post=' + encodeURIComponent(postId)).then(function (data) {
      state.replies[postId] = (data && Array.isArray(data.replies) ? data.replies : []).map(decorate);
      renderAll();
    }).catch(function () {});
  }

  function submitReply(postId, text, done) {
    var body = String(text || '').trim();
    if (!body) return done(T('cBody'));
    if (body.length > MAX_REPLY) return done(T('cTooLong', { n: MAX_REPLY }));
    var found = body.match(/https:\/\/\S+/);
    var link = found ? found[0] : '';
    if (link && linkProblem(link)) return done(T('cBad'));

    var finish = function (reply) {
      var list = state.replies[postId] || (state.replies[postId] = []);
      if (reply) list.push(decorate(reply));
      state.repliesOpen[postId] = true;
      state.replyForm[postId] = false;
      state.posts.forEach(function (p) {
        if (p.id === postId) p.replyCount = Number(p.replyCount || 0) + 1;
      });
      done('');
      renderAll();
    };

    if (remote()) {
      api('/api/posts', {
        method: 'POST',
        body: { body: body, parentId: postId, link: link || null, handle: handle() }
      }).then(function (data) {
        finish(data && data.post ? data.post : null);
      }, function (err) {
        if (err && err.status === 429) return done(T('cRateReply'));
        if (err && err.status === 400) return done(err.code === 'link' ? T('cBad') : T('cTooLong', { n: MAX_REPLY }));
        done(T('cOffline'));
      });
      return;
    }

    var reply = {
      id: 'r' + Date.now().toString(36),
      session: sessionId(),
      handle: handle(),
      body: body,
      link: link || null,
      parentId: postId,
      createdAt: new Date().toISOString(),
      mine: true,
      local: true
    };
    var posts = read(K.posts, []);
    posts.unshift(reply);
    write(K.posts, posts.slice(0, 60));
    finish(reply);
  }

  /* -------------------------------------------------------------------- chat */
  function chatMessages() {
    var list;
    if (remote()) {
      list = state.msgs[state.channel] || [];
    } else {
      list = read(K.msgs, {})[state.channel] || [];
    }
    return list.filter(function (m) { return !isHidden(m); });
  }
  function canSend() {
    var now = Date.now();
    var mine = chatMessages().filter(function (m) { return m.session === sessionId() || m.mine; });
    var last = mine[mine.length - 1];
    if (last && now - new Date(last.createdAt).getTime() < 3000) return false;
    var minute = mine.filter(function (m) { return now - new Date(m.createdAt).getTime() < 60000; });
    return minute.length < 20;
  }

  /* One poller for every situation: the lounge re-renders quietly while it is
     open, and a closed lounge raises a popup for messages that arrive. */
  function pollChat() {
    if (!remote()) return Promise.resolve();
    if (document.visibilityState === 'hidden') return Promise.resolve();
    var channel = state.channel;
    var after = state.chatLast[channel] || 0;
    var query = '/api/chat?channel=' + encodeURIComponent(channel) + (after ? '&after=' + after : '&limit=60');
    return api(query).then(function (data) {
      var list = state.msgs[channel] || (state.msgs[channel] = []);
      var fresh = [];
      (data && data.messages ? data.messages : []).forEach(function (m) {
        var at = new Date(m.createdAt).getTime();
        var known = list.some(function (x) { return x.id === m.id; });
        if (!known) {
          list.push(m);
          if (after && !m.mine) fresh.push(m);
        }
        if (at > (state.chatLast[channel] || 0)) state.chatLast[channel] = at;
      });
      list.sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
      state.msgs[channel] = list.slice(-150);
      if (channel === state.channel && lounge && !lounge.hidden) renderChat();
      if (fresh.length) notify(fresh);
    }).catch(function () {});
  }
  function loadChat(channel) {
    var previous = state.channel;
    if (channel && channel !== previous) state.channel = channel;
    return pollChat();
  }

  function sendMessage(text, done) {
    var body = String(text || '').trim();
    if (!body) return done('');
    if (body.length > 400) return done(T('cTooLong', { n: 400 }));
    if (!canSend()) return done(T('cRate'));
    var link = '';
    var m = body.match(/https:\/\/\S+/);
    if (m) {
      link = m[0];
      var problem = linkProblem(link);
      if (problem) return done(T('cBad'));
    }

    if (remote()) {
      api('/api/chat', {
        method: 'POST',
        body: { channel: state.channel, body: body, link: link || null, handle: handle() }
      }).then(function (data) {
        if (data && data.message) {
          data.message.mine = true;
          var list = state.msgs[state.channel] || [];
          if (!list.some(function (x) { return x.id === data.message.id; })) list.push(data.message);
          state.msgs[state.channel] = list.slice(-150);
          state.chatLast[state.channel] = new Date(data.message.createdAt).getTime();
        }
        done('');
        renderChat();
      }, function (err) {
        if (err.status === 429) return done(T('cRate'));
        if (err.status === 400) return done(err.code === 'link' ? T('cBad') : T('cTooLong', { n: 400 }));
        if (err.status === 401) return done(T('cOffline'));
        done(T('cOffline'));
      });
      return null;
    }

    var msg = {
      id: 'm' + Date.now().toString(36),
      session: sessionId(),
      handle: handle(),
      body: body,
      link: link || null,
      channel: state.channel,
      createdAt: new Date().toISOString(),
      mine: true
    };
    var all = read(K.msgs, {});
    all[state.channel] = (all[state.channel] || []).concat(msg).slice(-120);
    write(K.msgs, all);
    done('');
    renderChat();
    return msg;
  }

  /* ------------------------------------------------------- chat notifications */
  var notice = null;
  function ensureNotice() {
    if (notice) return notice;
    notice = document.createElement('div');
    notice.className = 'comm-notice';
    notice.setAttribute('role', 'status');
    notice.hidden = true;
    notice.innerHTML =
      '<span class="comm-notice-icon" aria-hidden="true">💬</span>' +
      '<div class="comm-notice-body"><b data-notice-title></b><p data-notice-text></p></div>' +
      '<button type="button" class="comm-notice-open" data-notice-open>' + T('cOpen') + '</button>' +
      '<button type="button" class="comm-notice-x" data-notice-close aria-label="' + T('close') + '">✕</button>';
    document.body.appendChild(notice);
    notice.querySelector('[data-notice-open]').addEventListener('click', function () {
      hideNotice();
      openChat();
    });
    notice.querySelector('[data-notice-close]').addEventListener('click', hideNotice);
    return notice;
  }
  function hideNotice() {
    clearTimeout(state.noticeTimer);
    if (notice) notice.hidden = true;
  }
  function notify(messages) {
    if (!messages.length) return;
    if (lounge && !lounge.hidden) return;
    if (document.visibilityState === 'hidden') return;
    state.unread += messages.length;
    renderUnread();
    var last = messages[messages.length - 1];
    var el = ensureNotice();
    el.querySelector('[data-notice-title]').textContent = T('cNewMsg', { n: messages.length });
    el.querySelector('[data-notice-text]').textContent = last.handle + ': ' + String(last.body || '').slice(0, 120);
    el.querySelector('[data-notice-open]').textContent = T('cOpen');
    el.hidden = false;
    clearTimeout(state.noticeTimer);
    state.noticeTimer = setTimeout(function () { el.hidden = true; }, 9000);
  }
  function renderUnread() {
    var fab = document.querySelector('[data-lounge-open]');
    if (!fab) return;
    var badge = fab.querySelector('[data-lounge-badge]');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'lounge-badge';
      badge.setAttribute('data-lounge-badge', '');
      fab.appendChild(badge);
    }
    badge.textContent = state.unread > 9 ? '9+' : String(state.unread);
    badge.hidden = !state.unread;
  }

  /* ------------------------------------------------------------------ render */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function timeAgo(iso) {
    var diff = Math.max(0, Date.now() - new Date(iso).getTime());
    var min = Math.round(diff / 60000);
    if (min < 1) return 'now';
    if (min < 60) return min + 'm';
    var h = Math.round(min / 60);
    if (h < 24) return h + 'h';
    return Math.round(h / 24) + 'd';
  }
  function feedPosts() {
    var list;
    if (remote()) {
      list = state.posts.slice();
      pendingItems().forEach(function (p) { list.unshift(p); });
    } else {
      list = read(K.posts, []).filter(function (p) { return !p.parentId; });
    }
    return list
      .filter(function (p) { return !isHidden(p); })
      .map(decorate);
  }

  function modeNote() { return remote() ? T('cLive') : T('cLocal'); }

  function pushToast(message) {
    var t = document.getElementById('hubToast');
    if (!t) return;
    t.textContent = message;
    t.style.opacity = '1';
    clearTimeout(t._c);
    t._c = setTimeout(function () { t.style.opacity = '0'; }, 2600);
  }

  function replyItemHTML(reply) {
    return '<div class="post-reply" data-reply-id="' + esc(reply.id) + '">' +
      '<span class="post-reply-who">' + esc(reply.handle) + ' <i>' + esc(reply.timeLabel || '') + '</i></span>' +
      '<p>' + esc(reply.body) + '</p>' +
      '<div class="post-reply-actions">' +
        (reply.mine || reply.local ? '<button type="button" data-delete="' + esc(reply.id) + '">' + T('cDelete') + '</button>' : '') +
        '<button type="button" data-report="' + esc(reply.id) + '">' + T('cReport') + '</button>' +
      '</div>' +
    '</div>';
  }

  /* The community card is used by the feed (assets/hub-feed.js) and by the
     showcase filter, so it lives here with its own handlers. */
  function cardHTML(post) {
    var id = esc(post.id);
    var media = '';
    if (post.mediaUrl) {
      media = post.mediaType === 'video'
        ? '<video class="post-media" src="' + esc(post.mediaUrl) + '" controls muted playsinline preload="metadata"></video>'
        : '<img class="post-media" src="' + esc(post.mediaUrl) + '" alt="" loading="lazy">';
    }
    var link = post.link
      ? '<a class="post-link" href="' + esc(post.link) + '" target="_blank" rel="noopener nofollow ugc">🔗 ' + esc(String(post.link).replace(/^https:\/\//, '').slice(0, 60)) + '</a>'
      : '';
    var tags = (post.tags || []).slice(0, 3).map(function (t) {
      return '<span class="post-tag">#' + esc(t) + '</span>';
    }).join('');
    var pending = !!post.pending;
    var open = !!state.repliesOpen[post.id];
    var replies = state.replies[post.id] || [];
    var count = post.replyCount || replies.length || 0;
    var stats = '<div class="post-stats">' +
      '<button type="button" class="post-stat" data-replies-toggle="' + id + '" aria-expanded="' + (open ? 'true' : 'false') + '">💬 ' + count + '</button>' +
      '<span class="post-stat is-muted" data-views="' + id + '" title="' + T('cViews') + '">👁 ' + viewLabel(post.views) + '</span>' +
      (pending ? '' : '<button type="button" class="post-stat" data-reply="' + id + '">' + T('cReply') + '</button>') +
      ((post.mine || post.local || pending) ? '<button type="button" class="post-stat is-danger" data-delete="' + id + '">' + T('cDelete') + '</button>' : '') +
    '</div>';
    var thread = open
      ? '<div class="post-replies" data-replies-for="' + id + '">' +
          (replies.length
            ? replies.map(replyItemHTML).join('')
            : '<p class="post-replies-empty">' + T('cNoReplies') + '</p>') +
        '</div>'
      : '';
    var form = state.replyForm[post.id] && !pending
      ? '<form class="post-reply-form" data-reply-form="' + id + '">' +
          '<textarea maxlength="400" rows="2" placeholder="' + esc(T('cReplyPh')) + '"></textarea>' +
          '<div class="post-reply-send"><button type="submit" class="dih-btn dih-btn-primary">' + T('cReplySend') + '</button></div>' +
          '<p class="comm-error" data-reply-error hidden></p>' +
        '</form>'
      : '';
    return '' +
      '<article class="feed-card is-community' + (media ? ' is-media' : '') + '" data-cid="' + id + '">' +
        '<div class="feed-top">' +
          '<span class="feed-badge" aria-hidden="true">💬</span>' +
          '<div class="feed-meta">' +
            '<span class="feed-cat">' + T('cBadge') + '</span>' +
            '<span class="feed-why">' + esc(post.handle) + ' · ' + esc(post.timeLabel || '') + '</span>' +
          '</div>' +
          '<button type="button" class="feed-pin" data-report="' + id + '" title="' + T('cReport') + '" aria-label="' + T('cReport') + '">⚑</button>' +
        '</div>' +
        media +
        '<p class="post-body">' + esc(post.body) + '</p>' +
        (link || tags ? '<div class="post-foot">' + link + tags + '</div>' : '') +
        stats +
        thread +
        form +
        (pending
          ? '<span class="post-local">' + T('cPending') + '</span>'
          : (post.local ? '<span class="post-local">' + T('cLocal') + '</span>' : '')) +
      '</article>';
  }

  /* ------------------------------------------------------------------ composer */
  var composer = null;
  function buildComposer() {
    composer = document.createElement('div');
    composer.className = 'hub-modal comm-modal';
    composer.setAttribute('role', 'dialog');
    composer.setAttribute('aria-modal', 'true');
    composer.innerHTML =
      '<div class="hub-modal-scrim" data-comm-close></div>' +
      '<div class="hub-modal-card comm-card">' +
        '<div class="hub-modal-head">' +
          '<span class="hub-privacy">💬 ' + esc(modeNote()) + '</span>' +
          '<button type="button" class="hub-x" data-comm-close aria-label="' + T('close') + '">✕</button>' +
        '</div>' +
        '<div class="hub-modal-body">' +
          '<h2 class="hub-title">' + T('cTitle') + '</h2>' +
          '<p class="hub-lead">' + T('cSub') + '</p>' +
          '<div class="comm-field"><label>' + T('cBody') + '</label>' +
            '<textarea data-comm-body maxlength="500" rows="4"></textarea>' +
            '<span class="comm-count" data-comm-count>0 / 500</span></div>' +
          '<div class="comm-field"><label>' + T('cTags') + '</label><div class="comm-tags">' +
            TAGS.map(function (tag) { return '<button type="button" class="hub-tag" data-comm-tag="' + tag + '" aria-pressed="false">#' + tag + '</button>'; }).join('') +
          '</div></div>' +
          '<div class="comm-field"><label>' + T('cLink') + '</label>' +
            '<input type="url" data-comm-link placeholder="' + T('cLinkPh') + '" inputmode="url"></div>' +
          '<div class="comm-field"><label>' + T('cMedia') + '</label>' +
            '<input type="file" data-comm-media accept="image/jpeg,image/png,image/webp,video/mp4,video/webm">' +
            '<p class="hub-step-note">' + T('cMediaHint') + '</p>' +
            '<div class="comm-media-preview" data-comm-preview></div></div>' +
          '<p class="comm-error" data-comm-error hidden></p>' +
          '<p class="hub-step-note">' + T('cSignupNote') + ' <a href="/settings">' + T('cSignup') + '</a></p>' +
        '</div>' +
        '<div class="hub-modal-foot">' +
          '<button type="button" class="dih-btn dih-btn-primary" data-comm-submit>' + T('cPost') + '</button>' +
          '<span class="hub-foot-note">' + T('cHandle') + ': <b>' + esc(handle()) + '</b> <span class="anon-tag">#anon</span></span>' +
        '</div>' +
      '</div>';
    document.body.appendChild(composer);

    var tags = [];
    var bodyEl = composer.querySelector('[data-comm-body]');
    var countEl = composer.querySelector('[data-comm-count]');
    var errEl = composer.querySelector('[data-comm-error]');
    var preview = composer.querySelector('[data-comm-preview]');

    composer.querySelectorAll('[data-comm-close]').forEach(function (b) { b.addEventListener('click', closeComposer); });
    bodyEl.addEventListener('input', function () { countEl.textContent = bodyEl.value.length + ' / 500'; });
    composer.querySelectorAll('[data-comm-tag]').forEach(function (b) {
      b.addEventListener('click', function () {
        var tag = b.getAttribute('data-comm-tag');
        var at = tags.indexOf(tag);
        if (at > -1) tags.splice(at, 1); else tags.push(tag);
        b.setAttribute('aria-pressed', at > -1 ? 'false' : 'true');
      });
    });
    composer.querySelector('[data-comm-media]').addEventListener('change', function (e) {
      preview.innerHTML = '';
      errEl.hidden = true;
      prepareMedia(e.target.files[0], function (error) {
        if (error) { errEl.textContent = error; errEl.hidden = false; return; }
        if (!state.media) return;
        if (state.media.type === 'image') preview.innerHTML = '<img src="' + state.media.data + '" alt="">';
        else preview.innerHTML = '<video src="' + URL.createObjectURL(state.media.blob) + '" controls muted></video>';
      });
    });
    composer.querySelector('[data-comm-submit]').addEventListener('click', function () {
      var btn = composer.querySelector('[data-comm-submit]');
      btn.disabled = true;
      errEl.hidden = true;
      submitPost({
        body: bodyEl.value,
        link: composer.querySelector('[data-comm-link]').value,
        tags: tags
      }, function (error, info) {
        btn.disabled = false;
        if (error) { errEl.textContent = error; errEl.hidden = false; return; }
        bodyEl.value = '';
        countEl.textContent = '0 / 500';
        tags = [];
        preview.innerHTML = '';
        composer.querySelector('[data-comm-link]').value = '';
        closeComposer();
        pushToast(info && info.queued ? T('cPending') : T('cPost') + ' ✓');
        renderAll();
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && composer && !composer.hidden) closeComposer(); });
  }
  function openComposer() {
    if (!composer) buildComposer();
    state.media = null;
    composer.hidden = false;
    document.body.classList.add('hub-locked');
    setTimeout(function () { var b = composer.querySelector('[data-comm-body]'); if (b) b.focus(); }, 60);
  }
  function closeComposer() {
    if (composer) composer.hidden = true;
    document.body.classList.remove('hub-locked');
  }

  /* --------------------------------------------------------------------- chat */
  var lounge = null;
  function buildLounge() {
    lounge = document.createElement('div');
    lounge.className = 'comm-lounge';
    lounge.setAttribute('role', 'complementary');
    lounge.setAttribute('aria-label', T('cChat'));
    lounge.innerHTML =
      '<div class="lounge-head"><b>' + T('cChat') + '</b>' +
        '<span class="lounge-sub">' + T('cChatSub') + '</span>' +
        '<button type="button" class="hub-x" data-lounge-close aria-label="' + T('close') + '">✕</button></div>' +
      '<div class="lounge-channels" role="tablist">' +
        CHANNELS.map(function (c) {
          return '<button type="button" role="tab" data-channel="' + c + '" aria-pressed="' + (c === state.channel ? 'true' : 'false') + '">' + esc(channelLabel(c)) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="lounge-log" data-lounge-log></div>' +
      '<div class="lounge-send">' +
        '<input type="text" data-lounge-input maxlength="400" placeholder="' + T('cChatPh') + '">' +
        '<button type="button" class="dih-btn dih-btn-primary" data-lounge-send>' + T('cSend') + '</button>' +
      '</div>' +
      '<p class="comm-error" data-lounge-error hidden></p>' +
      '<div class="lounge-foot">' + T('cHandle') + ': <b>' + esc(handle()) + '</b> <span class="anon-tag">#anon</span> · ' + esc(modeNote()) + '</div>';
    document.body.appendChild(lounge);

    lounge.querySelector('[data-lounge-close]').addEventListener('click', closeChat);
    lounge.querySelectorAll('[data-channel]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.channel = b.getAttribute('data-channel');
        lounge.querySelectorAll('[data-channel]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        state.unread = 0;
        renderUnread();
        renderChat();
        loadChat(state.channel);
      });
    });
    var input = lounge.querySelector('[data-lounge-input]');
    var send = function () {
      var errorEl = lounge.querySelector('[data-lounge-error]');
      errorEl.hidden = true;
      sendMessage(input.value, function (error) {
        if (error) { errorEl.textContent = error; errorEl.hidden = false; return; }
        input.value = '';
      });
    };
    lounge.querySelector('[data-lounge-send]').addEventListener('click', send);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    renderChat();
  }
  function renderChat() {
    if (!lounge) return;
    var log = lounge.querySelector('[data-lounge-log]');
    if (!log) return;
    var msgs = chatMessages();
    log.innerHTML = msgs.length
      ? msgs.map(function (m) {
          return '<div class="lounge-msg" data-mid="' + esc(m.id) + '">' +
            '<span class="lounge-who">' + esc(m.handle) + ' <span class="anon-tag">#anon</span> <i>' + timeAgo(m.createdAt) + '</i></span>' +
            '<p>' + esc(m.body) + '</p>' +
            (m.link ? '<a href="' + esc(m.link) + '" target="_blank" rel="noopener nofollow ugc">' + esc(m.link) + '</a>' : '') +
            '<div class="lounge-actions">' +
              (m.mine || m.session === sessionId() ? '<button type="button" class="lounge-report" data-delete="' + esc(m.id) + '">' + T('cDelete') + '</button>' : '') +
              '<button type="button" class="lounge-report" data-report="' + esc(m.id) + '">' + T('cReport') + '</button>' +
            '</div>' +
          '</div>';
        }).join('')
      : '<p class="lounge-empty">' + T('cChatPh') + '</p>';
    var atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    if (atBottom) log.scrollTop = log.scrollHeight;
  }
  function openChat() {
    if (!lounge) buildLounge();
    lounge.hidden = false;
    document.body.classList.add('lounge-open');
    state.unread = 0;
    renderUnread();
    hideNotice();
    loadChat(state.channel);
    if (state.chatTimer) clearInterval(state.chatTimer);
    if (remote()) {
      state.chatTimer = setInterval(function () {
        if (document.visibilityState === 'hidden') return;
        pollChat();
      }, CHAT_POLL_MS);
    }
    var input = lounge.querySelector('[data-lounge-input]');
    if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 80);
  }
  function closeChat() {
    if (lounge) lounge.hidden = true;
    document.body.classList.remove('lounge-open');
    if (state.chatTimer) { clearInterval(state.chatTimer); state.chatTimer = null; }
  }

  function renderAll() {
    renderChat();
    document.dispatchEvent(new CustomEvent('dih:community'));
    scheduleViews();
  }

  /* ------------------------------------------------------------------ actions */
  function toggleReplies(postId) {
    state.repliesOpen[postId] = !state.repliesOpen[postId];
    if (state.repliesOpen[postId] && !state.replies[postId]) loadReplies(postId);
    renderAll();
  }
  function openReplyForm(postId) {
    state.replyForm[postId] = !state.replyForm[postId];
    if (state.replyForm[postId]) state.repliesOpen[postId] = true;
    renderAll();
    if (state.replyForm[postId]) {
      setTimeout(function () {
        var box = document.querySelector('[data-reply-form="' + postId + '"] textarea');
        if (box) box.focus({ preventScroll: true });
      }, 60);
    }
  }

  /* --------------------------------------------------------------------- boot */
  function boot() {
    sessionId();
    token();
    state.blocked = hiddenSet();
    state.reported = read(K.reported, []);
    state.viewed = read(K.viewed, []);

    /* Video blobs live in IndexedDB; give the feed their object URLs. */
    read(K.posts, []).forEach(function (p) {
      if (p.mediaKey && p.mediaType === 'video') {
        idbGet(p.mediaKey).then(function (blob) {
          if (blob) { state.videos[p.mediaKey] = URL.createObjectURL(blob); renderAll(); }
        });
      }
    });
    pendingItems().forEach(function (p) {
      if (p.mediaKey) {
        idbGet(p.mediaKey).then(function (blob) {
          if (blob) { state.videos[p.mediaKey] = URL.createObjectURL(blob); renderAll(); }
        });
      }
    });

    if (remote()) {
      refreshPosts();
      flushPending().then(refreshPosts);
      pollChat();
      state.feedTimer = setInterval(function () {
        if (document.visibilityState === 'hidden') return;
        refreshPosts();
        flushPending();
      }, FEED_POLL_MS);
      /* A closed lounge still listens, quietly, so new messages raise a popup
         instead of waiting for the reader to open the chat. */
      state.quietTimer = setInterval(function () {
        if (lounge && !lounge.hidden) return;
        pollChat();
      }, QUIET_POLL_MS);
      window.addEventListener('online', function () {
        flushPending().then(refreshPosts);
        pollChat();
      });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        if (remote()) { pollChat(); refreshPosts(); }
        scheduleViews();
      }
    });

    document.addEventListener('click', function (e) {
      var open = e.target.closest('[data-comm-open]');
      if (open) { e.preventDefault(); openComposer(); return; }
      var del = e.target.closest('[data-delete]');
      if (del) { e.preventDefault(); removeItem(del.getAttribute('data-delete')); return; }
      var reportBtn = e.target.closest('[data-report]');
      if (reportBtn) { e.preventDefault(); report(reportBtn.getAttribute('data-report')); return; }
      var thread = e.target.closest('[data-replies-toggle]');
      if (thread) { e.preventDefault(); toggleReplies(thread.getAttribute('data-replies-toggle')); return; }
      var reply = e.target.closest('[data-reply]');
      if (reply) { e.preventDefault(); openReplyForm(reply.getAttribute('data-reply')); return; }
      var chatBtn = e.target.closest('[data-lounge-open]');
      if (chatBtn) { e.preventDefault(); openChat(); return; }
      if (e.target.closest('[data-notice-close]')) { hideNotice(); }
    });

    document.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-reply-form]');
      if (!form) return;
      e.preventDefault();
      var postId = form.getAttribute('data-reply-form');
      var box = form.querySelector('textarea');
      var errEl = form.querySelector('[data-reply-error]');
      var btn = form.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (errEl) errEl.hidden = true;
      submitReply(postId, box ? box.value : '', function (error) {
        if (btn) btn.disabled = false;
        if (error) {
          if (errEl) { errEl.textContent = error; errEl.hidden = false; }
          return;
        }
        pushToast(T('cReplySent'));
      });
    });

    renderUnread();
    document.dispatchEvent(new CustomEvent('dih:community'));
  }

  window.DIH_COMMUNITY = {
    feedPosts: feedPosts,
    cardHTML: cardHTML,
    openComposer: openComposer,
    openChat: openChat,
    closeChat: closeChat,
    handle: handle,
    sessionId: sessionId,
    sendMessage: sendMessage,
    submitPost: submitPost,
    submitReply: submitReply,
    removeItem: removeItem,
    linkProblem: linkProblem,
    rootHost: rootHost,
    refresh: refreshPosts,
    loadChat: loadChat,
    mode: function () { return remote() ? 'remote' : 'local'; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
