/* Digital Infohub — anonymous-first community feed and Hub Lounge chat.

   Two modes, chosen in assets/community-config.js:
     mode: 'local'     everything stays in this browser (IndexedDB + localStorage).
     mode: 'supabase'  posts and chat go to your own Supabase project through the
                       public anon key, with RLS, a rate-limit function and a
                       server-side domain allowlist (see community/schema.sql).

   Safety rails, both modes:
     - text is never inserted as HTML; every string goes through esc()
     - links must be https and on the trusted-domain allowlist; shorteners are
       rejected outright, on the client and again in the database trigger
     - images are re-encoded to WebP on a canvas (which also drops EXIF/GPS)
     - video is MP4/WebM only, checked for duration and size before it is kept
     - 5 posts / hour, 1 chat message / 3 s, 20 / minute per session
     - report and block hide content immediately, per device */
(function () {
  'use strict';

  var CFG = window.DIH_COMMUNITY_CONFIG || { mode: 'local' };
  var L = window.DIH_HUB_LANG;
  function T(k, v) { return L ? L.t(k, v) : k; }

  var K = {
    posts: 'dih_community_posts',
    msgs: 'dih_community_msgs',
    session: 'dih_community_session',
    blocked: 'dih_community_blocked',
    reported: 'dih_community_reported',
    handle: 'hub_handle'
  };
  var CHANNELS = ['general', 'creative-showcase', 'tech-and-tools', 'japan-and-travel'];
  var TAGS = ['CreativeStudio', 'JapanDesk', 'GameDev', 'TechTips', 'Showcase'];
  var MAX_BODY = 500;
  var MAX_IMAGE_BYTES = 12 * 1024 * 1024;   /* pre-compression ceiling */
  var MAX_VIDEO_BYTES = 18 * 1024 * 1024;
  var MAX_VIDEO_SECONDS = 30;

  var ALLOWED = ['youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'instagram.com', 'threads.net', 'bsky.app', 'tiktok.com', 'reddit.com', 'linkedin.com', 'twitch.tv', 'github.com', 'gitlab.com', 'itch.io', 'gd.games', 'codepen.io', 'figma.com', 'behance.net', 'dribbble.com', 'etsy.com', 'shopify.com', 'gumroad.com', 'ko-fi.com', 'patreon.com', 'digitalinfohub.net'];
  var SHORTENERS = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly', 'rebrand.ly', 'cutt.ly', 'shorturl.at'];

  var state = { channel: 'general', media: null, blocked: [], reported: [], videos: {} };

  /* ------------------------------------------------------------- persistence */
  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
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
  function rootHost(url) {
    try {
      var u = new URL(url);
      if (u.protocol !== 'https:') return '';
      if (u.username || u.password) return '';
      var parts = u.hostname.toLowerCase().split('.');
      if (parts.length < 2) return '';
      if (/^\d+(\.\d+){3}$/.test(u.hostname)) return '';
      return parts.slice(-2).join('.');
    } catch (e) { return ''; }
  }
  function linkProblem(url) {
    var host = rootHost(url);
    if (!host) return T('cBad');
    if (SHORTENERS.indexOf(host) > -1) return T('cBad');
    if (ALLOWED.indexOf(host) === -1) return T('cBad');
    return '';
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

  /* --------------------------------------------------------------- moderation */
  function hiddenSet() { return read(K.blocked, []); }
  function isHidden(item) {
    if (item.hidden) return true;
    if (state.blocked.indexOf(item.session) > -1) return true;
    if (state.reported.indexOf(item.id) > -1) return true;
    return false;
  }
  function report(id) {
    var item = null;
    var posts = read(K.posts, []);
    for (var i = 0; i < posts.length; i++) if (posts[i].id === id) item = posts[i];
    if (!item) {
      var msgs = read(K.msgs, {});
      Object.keys(msgs).forEach(function (ch) {
        msgs[ch].forEach(function (m) { if (m.id === id) item = m; });
      });
    }
    if (item) {
      state.reported.push(id);
      write(K.reported, state.reported);
      /* Reporting hides that item. Blocking the author is separate, and never
         applies to your own session: otherwise one mistaken self-report would
         hide everything you ever posted here. */
      if (item.session && item.session !== sessionId() && state.blocked.indexOf(item.session) === -1) {
        state.blocked.push(item.session);
        write(K.blocked, state.blocked);
      }
    }
    if (CFG.mode === 'supabase' && item) {
      rest('reports', { method: 'POST', body: { target_type: item.body ? 'post' : 'message', target_id: id, reason: 'user', session_id: sessionId() } });
    }
    pushToast(T('cReported'));
    renderAll();
  }

  /* ---------------------------------------------------------------- transport */
  function rest(path, opts) {
    if (CFG.mode !== 'supabase' || !CFG.url) return Promise.resolve(null);
    opts = opts || {};
    var headers = {
      'apikey': CFG.anonKey,
      'Authorization': 'Bearer ' + CFG.anonKey,
      'Content-Type': 'application/json'
    };
    if (opts.prefer) headers.Prefer = opts.prefer;
    return fetch(CFG.url.replace(/\/$/, '') + '/rest/v1/' + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('community ' + r.status);
      return r.status === 204 ? null : r.json().catch(function () { return null; });
    });
  }
  function uploadMedia(media) {
    if (CFG.mode !== 'supabase' || !CFG.bucket) return Promise.resolve('');
    var ext = media.type === 'image' ? 'webp' : (media.blob.type.indexOf('webm') > -1 ? 'webm' : 'mp4');
    var path = 'anon/' + sessionId() + '/' + Date.now() + '.' + ext;
    var body = media.type === 'image'
      ? (function () { var b = atob(media.data.split(',')[1]); var a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; })()
      : media.blob;
    return fetch(CFG.url.replace(/\/$/, '') + '/storage/v1/object/' + CFG.bucket + '/' + path, {
      method: 'POST',
      headers: { apikey: CFG.anonKey, Authorization: 'Bearer ' + CFG.anonKey, 'Content-Type': media.type === 'image' ? 'image/webp' : media.blob.type, 'x-upsert': 'false' },
      body: body
    }).then(function (r) {
      if (!r.ok) throw new Error('upload ' + r.status);
      return CFG.url.replace(/\/$/, '') + '/storage/v1/object/public/' + CFG.bucket + '/' + path;
    });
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

  function submitPost(fields, done) {
    var body = String(fields.body || '').trim();
    if (!body) return done(T('cBody'));
    if (body.length > MAX_BODY) return done(T('cTooLong', { n: MAX_BODY }));
    if (!canPost()) return done(T('cRatePost'));
    var link = String(fields.link || '').trim();
    if (link) {
      if (link.indexOf('https://') !== 0) return done(T('cBad'));
      var problem = linkProblem(link);
      if (problem) return done(problem);
    }
    var tags = (fields.tags || []).filter(function (t) { return TAGS.indexOf(t) > -1; }).slice(0, 3);
    var media = state.media;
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
        createdAt: new Date().toISOString(),
        local: CFG.mode !== 'supabase'
      };
      if (media && media.type === 'video' && CFG.mode !== 'supabase') {
        idbPut('m' + post.id, media.blob).then(function () {
          post.mediaKey = 'm' + post.id;
          post.mediaUrl = '';
          storePost(post);
          done('');
        });
      } else {
        storePost(post);
        done('');
      }
      markPost();
    };
    if (!media) return finish('');
    if (CFG.mode === 'supabase') {
      uploadMedia(media).then(finish, function () { done(T('cTooBig')); });
    } else if (media.type === 'image') {
      finish(media.data);
    } else {
      finish('');
    }
  }

  function storePost(post) {
    var posts = read(K.posts, []);
    posts.unshift(post);
    write(K.posts, posts.slice(0, 40));
    state.media = null;
    document.dispatchEvent(new CustomEvent('dih:community'));
  }

  /* -------------------------------------------------------------------- chat */
  function chatMessages() {
    var all = read(K.msgs, {});
    return (all[state.channel] || []).filter(function (m) { return !isHidden(m); });
  }
  function canSend() {
    var now = Date.now();
    var mine = chatMessages().filter(function (m) { return m.session === sessionId(); });
    var last = mine[mine.length - 1];
    if (last && now - new Date(last.createdAt).getTime() < 3000) return false;
    var minute = mine.filter(function (m) { return now - new Date(m.createdAt).getTime() < 60000; });
    return minute.length < 20;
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
    var msg = { id: 'm' + Date.now().toString(36), session: sessionId(), handle: handle(), body: body, link: link || null, channel: state.channel, createdAt: new Date().toISOString() };
    var all = read(K.msgs, {});
    all[state.channel] = (all[state.channel] || []).concat(msg).slice(-120);
    write(K.msgs, all);
    if (CFG.mode === 'supabase') {
      rest('messages', { method: 'POST', body: { session_id: msg.session, handle: msg.handle, channel: msg.channel, body: msg.body, link: msg.link } })
        .then(function (rows) {
          if (Array.isArray(rows) && rows[0] && rows[0].id) { msg.id = rows[0].id; }
        }, function () {});
    }
    done('');
    renderChat();
    return msg;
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
    return read(K.posts, [])
      .filter(function (p) { return !isHidden(p); })
      .map(function (p) {
        var url = p.mediaUrl || state.videos[p.mediaKey] || '';
        return {
          id: p.id, body: p.body, handle: p.handle, createdAt: p.createdAt, timeLabel: timeAgo(p.createdAt),
          mediaUrl: url, mediaType: p.mediaType, link: p.link, tags: p.tags, local: p.local
        };
      });
  }

  function pushToast(message) {
    var t = document.getElementById('hubToast');
    if (!t) return;
    t.textContent = message;
    t.style.opacity = '1';
    clearTimeout(t._c);
    t._c = setTimeout(function () { t.style.opacity = '0'; }, 2200);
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
          '<span class="hub-privacy">💬 ' + T('cLocal') + '</span>' +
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
      }, function (error) {
        btn.disabled = false;
        if (error) { errEl.textContent = error; errEl.hidden = false; return; }
        bodyEl.value = '';
        countEl.textContent = '0 / 500';
        tags = [];
        preview.innerHTML = '';
        composer.querySelector('[data-comm-link]').value = '';
        closeComposer();
        pushToast(T('cPost') + ' ✓');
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
          return '<button type="button" role="tab" data-channel="' + c + '" aria-pressed="' + (c === state.channel ? 'true' : 'false') + '">#' + c + '</button>';
        }).join('') +
      '</div>' +
      '<div class="lounge-log" data-lounge-log></div>' +
      '<div class="lounge-send">' +
        '<input type="text" data-lounge-input maxlength="400" placeholder="' + T('cChatPh') + '">' +
        '<button type="button" class="dih-btn dih-btn-primary" data-lounge-send>' + T('cSend') + '</button>' +
      '</div>' +
      '<p class="comm-error" data-lounge-error hidden></p>' +
      '<div class="lounge-foot">' + T('cHandle') + ': <b>' + esc(handle()) + '</b> <span class="anon-tag">#anon</span> · ' + T('cLocal') + '</div>';
    document.body.appendChild(lounge);

    lounge.querySelector('[data-lounge-close]').addEventListener('click', closeChat);
    lounge.querySelectorAll('[data-channel]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.channel = b.getAttribute('data-channel');
        lounge.querySelectorAll('[data-channel]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        renderChat();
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
    var msgs = chatMessages();
    log.innerHTML = msgs.length
      ? msgs.map(function (m) {
          return '<div class="lounge-msg" data-mid="' + esc(m.id) + '">' +
            '<span class="lounge-who">' + esc(m.handle) + ' <span class="anon-tag">#anon</span> <i>' + timeAgo(m.createdAt) + '</i></span>' +
            '<p>' + esc(m.body) + '</p>' +
            (m.link ? '<a href="' + esc(m.link) + '" target="_blank" rel="noopener nofollow ugc">' + esc(m.link) + '</a>' : '') +
            '<button type="button" class="lounge-report" data-report="' + esc(m.id) + '">' + T('cReport') + '</button>' +
          '</div>';
        }).join('')
      : '<p class="lounge-empty">' + T('cChatPh') + '</p>';
    log.scrollTop = log.scrollHeight;
  }
  function openChat() {
    if (!lounge) buildLounge();
    lounge.hidden = false;
    document.body.classList.add('lounge-open');
    var input = lounge.querySelector('[data-lounge-input]');
    if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 80);
  }
  function closeChat() {
    if (lounge) lounge.hidden = true;
    document.body.classList.remove('lounge-open');
  }

  function renderAll() {
    renderChat();
    document.dispatchEvent(new CustomEvent('dih:community'));
  }

  /* --------------------------------------------------------------------- boot */
  function boot() {
    sessionId();
    state.blocked = hiddenSet();
    state.reported = read(K.reported, []);
    /* Trusted-domain list is data, not code: fetch it when present. */
    fetch('/community/trusted-domains.json', { cache: 'force-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (json) {
        if (!json) return;
        if (Array.isArray(json.allowed) && json.allowed.length) ALLOWED = json.allowed;
        if (Array.isArray(json.shorteners) && json.shorteners.length) SHORTENERS = json.shorteners;
      })
      .catch(function () {});
    /* Video blobs live in IndexedDB; give the feed their object URLs. */
    read(K.posts, []).forEach(function (p) {
      if (p.mediaKey && p.mediaType === 'video') {
        idbGet(p.mediaKey).then(function (blob) {
          if (blob) { state.videos[p.mediaKey] = URL.createObjectURL(blob); renderAll(); }
        });
      }
    });
    document.addEventListener('click', function (e) {
      var open = e.target.closest('[data-comm-open]');
      if (open) { e.preventDefault(); openComposer(); return; }
      var reportBtn = e.target.closest('[data-report]');
      if (reportBtn) { e.preventDefault(); report(reportBtn.getAttribute('data-report')); return; }
      var chatBtn = e.target.closest('[data-lounge-open]');
      if (chatBtn) { e.preventDefault(); openChat(); }
    });
    document.dispatchEvent(new CustomEvent('dih:community'));
  }

  window.DIH_COMMUNITY = {
    feedPosts: feedPosts,
    openComposer: openComposer,
    openChat: openChat,
    closeChat: closeChat,
    handle: handle,
    sessionId: sessionId,
    sendMessage: sendMessage,
    submitPost: submitPost,
    linkProblem: linkProblem,
    rootHost: rootHost,
    mode: function () { return CFG.mode; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
