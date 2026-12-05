/* Digital Infohub — the two dedicated community pages.

   One script for /community/chat and /community/post. It talks to the shared
   community API (community-api/worker.js) with exactly the same rules as
   assets/community.js: a random token in localStorage, sent as X-DIH-Session,
   which the server stores only as a SHA-256 hash. No account, no email, no
   tracking, and every piece of user text is inserted with textContent so a
   post can never inject markup.

   Pages are told apart by <body data-dih-community-page="chat|post">, which
   scripts/build_community_pages.py writes. */
(function () {
  'use strict';

  var CFG = window.DIH_COMMUNITY_CONFIG || { mode: 'local' };

  /* One list, five rooms. Ids must match CHANNELS in community-api/worker.js. */
  var CHANNELS = [
    { id: 'general', label: 'General', icon: '💬', blurb: 'Anything goes: a hello, a question, what you are working on today.' },
    { id: 'ai-tech', label: 'AI & Tech', icon: '🤖', blurb: 'Models, chips, security, the cloud — what changed and what it means.' },
    { id: 'tools-and-workflows', label: 'Tools & Workflows', icon: '🛠️', blurb: 'Apps, scripts and habits that save an hour a week.' },
    { id: 'markets', label: 'Markets', icon: '📈', blurb: 'Shares, crypto and the news moving them. Context, never tips.' },
    { id: 'games-and-vr', label: 'Games & 3D/VR', icon: '🎮', blurb: 'Browser games, Three.js, WebXR and things you built for fun.' }
  ];

  /* The server only accepts these tag values; labels are for readers.
     Must stay in step with TAGS in community-api/worker.js. */
  var TAGS = [
    { value: 'TechTips', label: '#TechTips' },
    { value: 'AI', label: '#AI' },
    { value: 'Tools', label: '#Tools' },
    { value: 'Markets', label: '#Markets' },
    { value: 'Games', label: '#Games' },
    { value: 'Question', label: '#Question' },
    { value: 'CreativeStudio', label: '#CreativeStudio' },
    { value: 'GameDev', label: '#GameDev' },
    { value: 'JapanDesk', label: '#JapanDesk' },
    { value: 'Showcase', label: '#Showcase' }
  ];

  /* Reactions live in assets/dih-reactions.js, shared with the homepage block. */
  var REACT = window.DIHReact;

  var K = {
    token: 'dih_community_token',
    handle: 'hub_handle',
    session: 'dih_community_session',
    sent: 'dih_chat_sent',
    viewed: 'dih_postpage_viewed'
  };
  var MAX_CHAT = 400;
  var MAX_POST = 500;
  var COOLDOWN_MS = 3000;

  /* ------------------------------------------------------------- utilities */
  function q(sel, root) { return (root || document).querySelector(sel); }
  function qa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined) return;
        if (key === 'class') node.className = value;
        else if (key === 'text') node.textContent = value;
        else if (key.slice(0, 2) === 'on') node.addEventListener(key.slice(2), value);
        else node.setAttribute(key, value);
      });
    }
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function readLS(key) { try { return localStorage.getItem(key) || ''; } catch (e) { return ''; } }
  function writeLS(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function readJSON(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (e) { return fallback; }
  }
  function writeJSON(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }

  function randomId(prefix) {
    return (prefix || '') + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function sessionId() {
    var id = readLS(K.session);
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      writeLS(K.session, id);
    }
    return id;
  }

  /* The shared API never sees this token, only its SHA-256. assets/dih-reactions.js
     owns it so the homepage and the feed are the same visitor. */
  function token() {
    return window.DIHReact ? window.DIHReact.token(true) : '';
  }

  function handle() {
    var chosen = readLS(K.handle).trim();
    if (chosen) return chosen;
    return 'Guest-' + sessionId().replace(/[^0-9a-z]/gi, '').slice(0, 4);
  }

  function base() { return String(CFG.apiBase || '').replace(/\/$/, ''); }
  function remote() { return CFG.mode === 'remote' && /^https?:\/\//.test(CFG.apiBase || ''); }

  function api(path, opts) {
    opts = opts || {};
    if (!remote()) {
      var off = new Error('This build is not connected to the community API.');
      off.offline = true;
      return Promise.reject(off);
    }
    var headers = { 'X-DIH-Session': token() };
    var body;
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }
    return fetch(base() + path, {
      method: opts.method || 'GET',
      headers: headers,
      body: body,
      cache: 'no-store',
      credentials: 'omit',
      mode: 'cors'
    }).then(function (response) {
      return response.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) {}
        if (!response.ok) {
          var err = new Error((data && data.error && data.error.message) || ('HTTP ' + response.status));
          err.status = response.status;
          err.code = (data && data.error && data.error.code) || '';
          throw err;
        }
        return data;
      });
    }, function () {
      var net = new Error('Could not reach the community API. Check your connection and try again.');
      net.network = true;
      throw net;
    });
  }

  function safeHref(value) {
    try {
      var url = new URL(String(value));
      return url.protocol === 'https:' ? url.href : '';
    } catch (e) { return ''; }
  }

  function shortLink(url) {
    return safeHref(url).replace(/^https:\/\//, '').slice(0, 64);
  }

  function ago(iso) {
    var at = Date.parse(iso);
    if (!at) return '';
    var seconds = Math.max(0, Math.round((Date.now() - at) / 1000));
    if (seconds < 45) return 'just now';
    if (seconds < 3600) return Math.round(seconds / 60) + ' min ago';
    if (seconds < 86400) return Math.round(seconds / 3600) + ' h ago';
    if (seconds < 604800) return Math.round(seconds / 86400) + ' d ago';
    return new Date(at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function absolute(iso) {
    var at = Date.parse(iso);
    return at ? new Date(at).toLocaleString() : '';
  }

  function initial(name) {
    return String(name || '?').replace(/[^A-Za-z0-9]/g, '').slice(0, 1).toUpperCase() || '?';
  }

  function setStatus(node, text, bad) {
    if (!node) return;
    node.textContent = text || '';
    node.classList.toggle('is-bad', !!bad);
  }

  /* ---------------------------------------------------------- media helpers
     Posts and chat share the same upload rules: images are re-encoded to WebP
     locally (EXIF/GPS gone), video stays MP4/WebM under 18 MB and 30 seconds. */
  function readImageFile(file) {
    return new Promise(function (resolve, reject) {
      var image = new Image();
      var url = URL.createObjectURL(file);
      image.onload = function () {
        var longest = Math.max(image.naturalWidth, image.naturalHeight) || 1;
        var scale = Math.min(1, 1600 / longest);
        var canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        var ctx = canvas.getContext('2d');
        if (!ctx) { URL.revokeObjectURL(url); reject(new Error('This browser cannot re-encode images.')); return; }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) {
          if (!blob) { reject(new Error('Could not read that image.')); return; }
          if (blob.type !== 'image/webp') { reject(new Error('This browser cannot convert photos to WebP. Try another browser.')); return; }
          resolve({ blob: blob, type: 'image/webp', width: canvas.width, height: canvas.height });
        }, 'image/webp', 0.86);
      };
      image.onerror = function () { URL.revokeObjectURL(url); reject(new Error('That file is not an image the browser can read.')); };
      image.src = url;
    });
  }

  function readVideoFile(file) {
    return new Promise(function (resolve, reject) {
      if (!/^video\/(mp4|webm)$/.test(file.type)) { reject(new Error('Video must be MP4 or WebM.')); return; }
      if (file.size > 18 * 1024 * 1024) { reject(new Error('Video must be 18 MB or smaller.')); return; }
      var video = document.createElement('video');
      var url = URL.createObjectURL(file);
      video.preload = 'metadata';
      video.onloadedmetadata = function () {
        var seconds = video.duration || 0;
        URL.revokeObjectURL(url);
        if (!isFinite(seconds) || seconds > 30.5) { reject(new Error('Keep video under 30 seconds.')); return; }
        resolve({ blob: file, type: file.type, seconds: seconds });
      };
      video.onerror = function () { URL.revokeObjectURL(url); reject(new Error('That video could not be read.')); };
      video.src = url;
    });
  }

  function uploadMedia(media) {
    return fetch(base() + '/api/media', {
      method: 'POST',
      headers: { 'X-DIH-Session': token(), 'Content-Type': media.type },
      body: media.blob,
      mode: 'cors'
    }).then(function (response) {
      return response.json().catch(function () { return null; }).then(function (data) {
        if (!response.ok) throw new Error((data && data.error && data.error.message) || ('Upload failed (' + response.status + ')'));
        return data;
      });
    }, function () { throw new Error('Could not upload the file. Check your connection.'); });
  }

  /* ================================================================== CHAT */
  function initChat() {
    var rail = q('[data-chat-rail]');
    var list = q('[data-chat-list]');
    var empty = q('[data-chat-empty]');
    var name = q('[data-chat-name]');
    var blurb = q('[data-chat-blurb]');
    var form = q('[data-chat-form]');
    var input = q('[data-chat-input]');
    var counter = q('[data-chat-count]');
    var send = q('[data-chat-send]');
    var error = q('[data-chat-error]');
    var status = q('[data-chat-status]');
    var refresh = q('[data-chat-refresh]');
    var mediaEl = q('[data-chat-media]');
    var previewEl = q('[data-chat-preview]');
    if (!list || !form) return;

    var state = { room: 'general', lastAt: 0, timer: null, cooling: 0, cooldownTimer: null, media: null };
    var sent = readJSON(K.sent, []);

    function roomById(id) {
      for (var i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].id === id) return CHANNELS[i];
      return CHANNELS[0];
    }

    function roomFromHash() {
      var id = String(location.hash || '').replace(/^#/, '');
      for (var i = 0; i < CHANNELS.length; i++) if (CHANNELS[i].id === id) return id;
      return '';
    }

    function buildRail() {
      rail.textContent = '';
      CHANNELS.forEach(function (channel) {
        var button = h('button', {
          type: 'button',
          role: 'tab',
          'data-room': channel.id,
          'aria-selected': channel.id === state.room ? 'true' : 'false',
          onclick: function () { selectRoom(channel.id); }
        }, [
          h('i', { 'aria-hidden': 'true', text: channel.icon }),
          h('span', null, [h('span', { text: channel.label })])
        ]);
        rail.appendChild(button);
      });
    }

    function paintRail() {
      qa('[data-room]', rail).forEach(function (button) {
        button.setAttribute('aria-selected', button.getAttribute('data-room') === state.room ? 'true' : 'false');
      });
    }

    function scrollBottom(force) {
      if (!force && list.scrollHeight - list.scrollTop - list.clientHeight > 160) return;
      list.scrollTop = list.scrollHeight;
    }

    function messageNode(message) {
      var mine = !!message.mine || sent.indexOf(message.id) > -1;
      var body = h('div', { class: 'chat-body', text: message.body || '' });
      var media = null;
      if (message.mediaUrl && message.mediaType === 'video') {
        media = h('video', { class: 'chat-media', src: message.mediaUrl, controls: 'controls', muted: 'muted', playsinline: 'playsinline', preload: 'metadata' });
      } else if (message.mediaUrl) {
        media = h('img', { class: 'chat-media', src: message.mediaUrl, alt: 'Photo shared in chat', loading: 'lazy' });
      }
      var href = message.link ? safeHref(message.link) : '';
      if (href) {
        body.appendChild(h('a', {
          class: 'chat-link',
          href: href,
          target: '_blank',
          rel: 'noopener nofollow ugc',
          text: '🔗 ' + shortLink(href)
        }));
      }
      return h('li', { class: 'chat-msg' + (mine ? ' is-mine' : ''), 'data-mid': message.id }, [
        h('div', { class: 'chat-who' }, [
          h('span', { text: message.handle || 'Guest' }),
          h('time', { datetime: message.createdAt || '', title: absolute(message.createdAt), text: ago(message.createdAt) })
        ]),
        media,
        body
      ]);
    }

    function appendMessage(message) {
      var atBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 160;
      list.appendChild(messageNode(message));
      if (empty) empty.hidden = true;
      if (atBottom) scrollBottom(true);
    }

    function loadRoom() {
      var room = state.room;
      state.lastAt = 0;
      list.textContent = '';
      if (empty) empty.hidden = true;
      setStatus(status, 'Loading #' + room + '…');
      api('/api/chat?channel=' + encodeURIComponent(room) + '&limit=60').then(function (data) {
        if (room !== state.room) return;
        var messages = (data && data.messages) || [];
        messages.forEach(function (message) { list.appendChild(messageNode(message)); });
        if (empty) empty.hidden = messages.length > 0;
        if (messages.length) {
          state.lastAt = Date.parse(messages[messages.length - 1].createdAt) || 0;
          scrollBottom(true);
        }
        setStatus(status, messages.length
          ? messages.length + ' message' + (messages.length === 1 ? '' : 's') + ' in #' + room + ' · shared with every visitor'
          : '');
      }).catch(function (err) {
        if (room !== state.room) return;
        if (empty) empty.hidden = true;
        setStatus(status, err.message || 'Could not load this room.', true);
      });
    }

    function poll() {
      if (document.hidden || !remote()) return;
      var room = state.room;
      var query = '/api/chat?channel=' + encodeURIComponent(room) +
        (state.lastAt ? '&after=' + state.lastAt : '&limit=60');
      api(query).then(function (data) {
        if (room !== state.room) return;
        var messages = (data && data.messages) || [];
        messages.forEach(function (message) {
          if (q('[data-mid="' + message.id + '"]', list)) return;
          appendMessage(message);
          state.lastAt = Math.max(state.lastAt, Date.parse(message.createdAt) || 0);
        });
      }).catch(function () { /* quiet: the next poll or a send will report */ });
    }

    function selectRoom(id) {
      var channel = roomById(id);
      state.room = channel.id;
      if (location.hash.replace(/^#/, '') !== channel.id) {
        history.replaceState(null, '', '#' + channel.id);
      }
      if (name) name.textContent = '#' + channel.id;
      if (blurb) blurb.textContent = channel.blurb;
      paintRail();
      if (error) error.hidden = true;
      loadRoom();
    }

    function tickCooldown() {
      if (!state.cooling) return;
      var left = Math.ceil((state.cooling - Date.now()) / 1000);
      if (left > 0) {
        if (send) send.textContent = 'Wait ' + left + 's';
        return;
      }
      state.cooling = 0;
      if (send) send.textContent = 'Send';
      if (send) send.disabled = false;
      clearInterval(state.cooldownTimer);
    }

    function startCooldown() {
      state.cooling = Date.now() + COOLDOWN_MS;
      if (send) send.disabled = true;
      clearInterval(state.cooldownTimer);
      state.cooldownTimer = setInterval(tickCooldown, 400);
      tickCooldown();
    }

    function clearChatMedia() {
      state.media = null;
      if (mediaEl) mediaEl.value = '';
      if (previewEl) { previewEl.hidden = true; previewEl.textContent = ''; }
    }

    if (mediaEl) {
      mediaEl.addEventListener('change', function () {
        var file = mediaEl.files && mediaEl.files[0];
        clearChatMedia();
        if (!file) return;
        if (error) error.hidden = true;
        if (!/^(image|video)\//.test(file.type)) {
          if (error) { error.textContent = 'Choose a photo or a short video.'; error.hidden = false; }
          return;
        }
        var task = /^video\//.test(file.type) ? readVideoFile(file) : readImageFile(file);
        task.then(function (media) {
          if (media.blob.size > 18 * 1024 * 1024) throw new Error('That file is too large after processing.');
          state.media = media;
          if (previewEl) {
            previewEl.hidden = false;
            previewEl.textContent = (media.type === 'image/webp' ? 'Photo ready' : 'Video ready') +
              ' · ' + Math.round(media.blob.size / 1024) + ' KB · press Send to upload';
          }
        }).catch(function (err) {
          clearChatMedia();
          if (error) { error.textContent = err.message || 'Could not read that file.'; error.hidden = false; }
        });
      });
    }

    input.addEventListener('input', function () {
      if (counter) counter.textContent = input.value.length + ' / ' + MAX_CHAT;
      if (counter) counter.classList.toggle('is-over', input.value.length > MAX_CHAT);
      if (input.value.length > MAX_CHAT) input.value = input.value.slice(0, MAX_CHAT);
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (state.cooling) return;
      var text = String(input.value || '').trim();
      if (error) error.hidden = true;
      if (!text && !state.media) {
        if (error) { error.textContent = 'Write something or attach a photo first.'; error.hidden = false; }
        return;
      }
      if (text.length > MAX_CHAT) {
        if (error) { error.textContent = 'Messages are limited to ' + MAX_CHAT + ' characters.'; error.hidden = false; }
        return;
      }
      if (send) { send.disabled = true; send.textContent = state.media ? 'Uploading…' : 'Sending…'; }
      var picked = state.media;
      (picked ? uploadMedia(picked) : Promise.resolve(null)).then(function (uploaded) {
        return api('/api/chat', {
          method: 'POST',
          body: { channel: state.room, body: text, link: null, handle: handle(), media: uploaded && uploaded.key ? { key: uploaded.key } : null }
        });
      }).then(function (data) {
        var message = data && data.message;
        if (message) {
          sent.push(message.id);
          writeJSON(K.sent, sent.slice(-60));
          appendMessage(message);
          state.lastAt = Math.max(state.lastAt, Date.parse(message.createdAt) || 0);
          scrollBottom(true);
        }
        input.value = '';
        if (counter) counter.textContent = '0 / ' + MAX_CHAT;
        clearChatMedia();
        startCooldown();
      }).catch(function (err) {
        if (send) { send.disabled = false; send.textContent = 'Send'; }
        if (error) { error.textContent = err.message || 'Could not send that.'; error.hidden = false; }
      });
    });

    if (refresh) {
      refresh.addEventListener('click', function () {
        loadRoom();
      });
    }

    window.addEventListener('hashchange', function () {
      var id = roomFromHash();
      if (id && id !== state.room) selectRoom(id);
    });

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) poll();
    });

    buildRail();
    selectRoom(roomFromHash() || CHANNELS[0].id);
    state.timer = setInterval(poll, 5000);

    if (!remote()) {
      setStatus(status, 'This build is not connected to the community API, so rooms cannot load.', true);
    }
  }

  /* ================================================================== POSTS */
  function initPosts() {
    var list = q('[data-post-list]');
    var form = q('[data-post-form]');
    var bodyEl = q('[data-post-body]');
    var counter = q('[data-post-count]');
    var tagsBox = q('[data-post-tags]');
    var linkEl = q('[data-post-link]');
    var mediaEl = q('[data-post-media]');
    var preview = q('[data-post-preview]');
    var error = q('[data-post-error]');
    var status = q('[data-feed-status]');
    var send = q('[data-post-send]');
    var who = q('[data-post-who]');
    var refresh = q('[data-post-refresh]');
    if (!list) return;

    var state = {
      posts: [], sort: 'recent', tags: [],
      replies: {}, open: {}, replyForm: {}, media: null, loaded: false,
      reacting: {}
    };
    var viewed = readJSON(K.viewed, []);

    if (who) who.textContent = 'Posting as ' + handle() + ' · saved on this device only';

    /* ---------------------------------------------------------- composer */
    function paintTags() {
      tagsBox.textContent = '';
      TAGS.forEach(function (tag) {
        tagsBox.appendChild(h('button', {
          type: 'button',
          'data-tag': tag.value,
          'aria-pressed': state.tags.indexOf(tag.value) > -1 ? 'true' : 'false',
          text: tag.label,
          onclick: function () {
            var at = state.tags.indexOf(tag.value);
            if (at > -1) state.tags.splice(at, 1);
            else if (state.tags.length < 3) state.tags.push(tag.value);
            paintTags();
          }
        }));
      });
    }

    function paintCounter() {
      if (!counter) return;
      var length = String(bodyEl.value || '').length;
      counter.textContent = length + ' / ' + MAX_POST;
      counter.classList.toggle('is-over', length > MAX_POST);
    }

    function clearMedia() {
      state.media = null;
      if (preview) { preview.textContent = ''; preview.hidden = true; }
      if (mediaEl) mediaEl.value = '';
    }

    function showMediaPreview(node, note) {
      if (!preview) return;
      preview.textContent = '';
      preview.appendChild(node);
      preview.appendChild(h('span', { text: note }));
      preview.appendChild(h('button', {
        type: 'button', text: 'Remove', onclick: clearMedia
      }));
      preview.hidden = false;
    }

    function readImage(file) {
      return new Promise(function (resolve, reject) {
        var image = new Image();
        var url = URL.createObjectURL(file);
        image.onload = function () {
          var longest = Math.max(image.naturalWidth, image.naturalHeight) || 1;
          var scale = Math.min(1, 1600 / longest);
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          var ctx = canvas.getContext('2d');
          if (!ctx) { URL.revokeObjectURL(url); reject(new Error('This browser cannot re-encode images.')); return; }
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          canvas.toBlob(function (blob) {
            if (!blob) { reject(new Error('Could not read that image.')); return; }
            /* Some browsers quietly fall back to PNG. The API only stores WebP,
               so say so here instead of sending a file it will refuse. */
            if (blob.type !== 'image/webp') {
              reject(new Error('This browser cannot convert photos to WebP. Try a different browser, or post without the image.'));
              return;
            }
            resolve({ blob: blob, type: 'image/webp', width: canvas.width, height: canvas.height });
          }, 'image/webp', 0.86);
        };
        image.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('That file is not an image the browser can read.'));
        };
        image.src = url;
      });
    }

    function readVideo(file) {
      return new Promise(function (resolve, reject) {
        if (!/^video\/(mp4|webm)$/.test(file.type)) {
          reject(new Error('Video must be MP4 or WebM.'));
          return;
        }
        if (file.size > 18 * 1024 * 1024) {
          reject(new Error('Video must be 18 MB or smaller.'));
          return;
        }
        var video = document.createElement('video');
        var url = URL.createObjectURL(file);
        video.preload = 'metadata';
        video.onloadedmetadata = function () {
          var seconds = video.duration || 0;
          URL.revokeObjectURL(url);
          if (!isFinite(seconds) || seconds > 30.5) {
            reject(new Error('Keep video under 30 seconds.'));
            return;
          }
          resolve({ blob: file, type: file.type, seconds: seconds });
        };
        video.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error('That video could not be read.'));
        };
        video.src = url;
      });
    }

    if (mediaEl) {
      mediaEl.addEventListener('change', function () {
        var file = mediaEl.files && mediaEl.files[0];
        clearMedia();
        if (!file) return;
        if (error) error.hidden = true;
        var task = /^video\//.test(file.type) ? readVideo(file) : readImage(file);
        task.then(function (media) {
          if (media.blob.size > 18 * 1024 * 1024) throw new Error('That file is still too large after compression.');
          state.media = media;
          var node;
          if (media.type === 'image/webp') {
            node = h('img', { alt: 'Selected image preview' });
            node.src = URL.createObjectURL(media.blob);
            showMediaPreview(node, 'WebP, ' + media.width + '×' + media.height + ' · EXIF and GPS stripped');
          } else {
            node = h('video', { muted: 'muted', playsinline: 'playsinline' });
            node.src = URL.createObjectURL(media.blob);
            showMediaPreview(node, (media.type === 'video/webm' ? 'WebM' : 'MP4') + ' · ' + Math.round(media.seconds) + 's');
          }
        }).catch(function (err) {
          clearMedia();
          if (error) { error.textContent = err.message; error.hidden = false; }
        });
      });
    }

    if (bodyEl) {
      bodyEl.addEventListener('input', paintCounter);
    }

    function upload(media) {
      return fetch(base() + '/api/media', {
        method: 'POST',
        headers: { 'X-DIH-Session': token(), 'Content-Type': media.type },
        body: media.blob,
        mode: 'cors'
      }).then(function (response) {
        return response.json().catch(function () { return null; }).then(function (data) {
          if (!response.ok) throw new Error((data && data.error && data.error.message) || ('Upload failed (' + response.status + ')'));
          return data;
        });
      }, function () {
        throw new Error('Could not upload the file. Check your connection.');
      });
    }

    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (error) error.hidden = true;
        var text = String(bodyEl.value || '').trim();
        var link = String(linkEl.value || '').trim();
        if (!text) {
          if (error) { error.textContent = 'Write something first.'; error.hidden = false; }
          return;
        }
        if (text.length > MAX_POST) {
          if (error) { error.textContent = 'Posts are limited to ' + MAX_POST + ' characters.'; error.hidden = false; }
          return;
        }
        if (link && !safeHref(link)) {
          if (error) { error.textContent = 'Links must be a plain https address.'; error.hidden = false; }
          return;
        }
        if (send) { send.disabled = true; send.textContent = 'Publishing…'; }

        var media = state.media;
        var preparing = media ? upload(media) : Promise.resolve(null);
        preparing.then(function (uploaded) {
          return api('/api/posts', {
            method: 'POST',
            body: {
              body: text,
              tags: state.tags.slice(),
              link: link || null,
              handle: handle(),
              media: uploaded && uploaded.key ? { key: uploaded.key } : null
            }
          });
        }).then(function (data) {
          var post = data && data.post;
          if (post) {
            state.posts.unshift(post);
            renderFeed();
          }
          bodyEl.value = '';
          if (linkEl) linkEl.value = '';
          state.tags = [];
          paintTags();
          paintCounter();
          clearMedia();
          if (send) send.textContent = 'Published ✓';
          setTimeout(function () { if (send) { send.textContent = 'Publish'; send.disabled = false; } }, 1600);
          setStatus(status, 'Posted. Everyone who opens the hub sees it.', false);
        }).catch(function (err) {
          if (send) { send.disabled = false; send.textContent = 'Publish'; }
          if (error) { error.textContent = err.message || 'Could not post that.'; error.hidden = false; }
        });
      });
    }

    /* --------------------------------------------------------------- feed */
    function loadFeed() {
      setStatus(status, state.loaded ? 'Refreshing…' : 'Loading the shared feed…');
      api('/api/posts?limit=30').then(function (data) {
        state.posts = ((data && data.posts) || []).filter(function (post) {
          /* Scratch rows from development ("Test post", "Test post 2") are not
             something a visitor came for. The homepage block already filters them. */
          return !/^test\s*post\b/i.test(String(post.body || '').trim());
        });
        state.loaded = true;
        renderFeed();
        setStatus(status, state.posts.length
          ? state.posts.length + ' post' + (state.posts.length === 1 ? '' : 's') + ' · shared with every visitor'
          : 'No posts yet. Yours can be the first.');
        markViews(state.posts);
      }).catch(function (err) {
        setStatus(status, err.message || 'Could not load the feed.', true);
      });
    }

    function markViews(posts) {
      if (!remote()) return;
      posts.slice(0, 12).forEach(function (post, index) {
        if (viewed.indexOf(post.id) > -1) return;
        setTimeout(function () {
          api('/api/view', { method: 'POST', body: { postId: post.id } }).then(function (data) {
            if (data && data.counted) {
              post.views = data.views;
              var node = q('[data-views="' + post.id + '"]');
              if (node) node.textContent = '👁 ' + data.views;
            }
            viewed.push(post.id);
            writeJSON(K.viewed, viewed.slice(-300));
          }).catch(function () {});
        }, 300 * index);
      });
    }

    function sorted() {
      var posts = state.posts.slice();
      if (state.sort === 'top') {
        posts.sort(function (a, b) {
          return (2 * reactionTotal(b) + (b.replyCount || 0)) - (2 * reactionTotal(a) + (a.replyCount || 0)) ||
            (b.views || 0) - (a.views || 0) ||
            (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
        });
      } else {
        posts.sort(function (a, b) {
          return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
        });
      }
      return posts;
    }

    function replyNode(reply) {
      return h('div', { class: 'post-reply' }, [
        h('span', { class: 'post-reply-who' }, [
          h('span', { text: reply.handle || 'Guest' }),
          h('i', { text: ago(reply.createdAt) })
        ]),
        h('p', { text: reply.body || '' })
      ]);
    }

    function reactionTotal(post) {
      return REACT ? REACT.total(post) : 0;
    }

    function reactionNodes(post) {
      if (!REACT || !remote()) return null;
      var buttons = REACT.nodes(post, h, { button: 'post-react' });
      buttons.forEach(function (button) {
        var kind = button.getAttribute('data-react').split(':')[1];
        button.addEventListener('click', function () { tapReaction(post, kind); });
      });
      return h('div', { class: 'post-reacts', role: 'group', 'aria-label': 'React to this post' }, buttons);
    }

    /* Repaint one card in place: a full re-render would close an open reply box
       and lose what the visitor had typed. */
    function paintReactions(post) {
      if (REACT) REACT.paintScope(document, post);
    }

    function tapReaction(post, kind) {
      if (!REACT || !remote()) return;
      paintReactions(post); /* optimistic: the module has already moved the count */
      REACT.toggle(post, kind).then(function () {
        paintReactions(post);
      }, function (err) {
        paintReactions(post);
        setStatus(status, err.message || 'Could not save that reaction.', true);
      });
    }

    function card(post) {
      var id = post.id;
      var thread = null;
      if (state.open[id]) {
        var replies = state.replies[id];
        thread = h('div', { class: 'post-replies', 'data-replies-for': id },
          replies && replies.length
            ? replies.map(replyNode)
            : [h('p', { class: 'post-replies-empty', text: replies ? 'No replies yet.' : 'Loading replies…' })]
        );
      }

      var replyForm = null;
      if (state.replyForm[id]) {
        var box = h('textarea', { maxlength: '400', rows: '2', placeholder: 'Reply to ' + (post.handle || 'Guest') + '…' });
        var formNode = h('form', { class: 'post-reply-form' }, [
          box,
          h('div', { class: 'post-reply-send' }, [
            h('button', { type: 'submit', class: 'comm-btn comm-btn-primary comm-btn-sm', text: 'Send reply' })
          ]),
          h('p', { class: 'comm-error', hidden: 'hidden' })
        ]);
        formNode.addEventListener('submit', function (event) {
          event.preventDefault();
          var text = String(box.value || '').trim();
          var errNode = q('.comm-error', formNode);
          if (!text) { errNode.textContent = 'Write a reply first.'; errNode.hidden = false; return; }
          if (text.length > 400) { errNode.textContent = 'Replies are limited to 400 characters.'; errNode.hidden = false; return; }
          var button = q('button', formNode);
          button.disabled = true;
          button.textContent = 'Sending…';
          api('/api/posts', {
            method: 'POST',
            body: { body: text, parentId: id, handle: handle(), link: null }
          }).then(function (data) {
            var reply = data && data.post;
            if (reply) {
              (state.replies[id] = state.replies[id] || []).push(reply);
              post.replyCount = (post.replyCount || 0) + 1;
              state.open[id] = true;
              state.replyForm[id] = false;
              renderFeed();
            }
          }).catch(function (err) {
            button.disabled = false;
            button.textContent = 'Send reply';
            errNode.textContent = err.message || 'Could not send that reply.';
            errNode.hidden = false;
          });
        });
        replyForm = formNode;
      }

      var media = null;
      if (post.mediaUrl && post.mediaType === 'video') {
        media = h('video', { class: 'post-card-media', src: post.mediaUrl, controls: 'controls', muted: 'muted', playsinline: 'playsinline', preload: 'metadata' });
      } else if (post.mediaUrl) {
        media = h('img', { class: 'post-card-media', src: post.mediaUrl, alt: 'Media shared with this post', loading: 'lazy' });
      }

      var link = null;
      if (post.link && safeHref(post.link)) {
        link = h('a', {
          class: 'post-link', href: safeHref(post.link), target: '_blank',
          rel: 'noopener nofollow ugc', text: '🔗 ' + shortLink(post.link)
        });
      }

      var tagNodes = (post.tags || []).map(function (tag) {
        return h('span', { class: 'post-tag', text: '#' + tag });
      });

      var reactions = reactionNodes(post);

      var stats = h('div', { class: 'post-card-stats' }, [
        h('button', {
          type: 'button', class: 'post-stat',
          'aria-expanded': state.open[id] ? 'true' : 'false',
          text: '💬 ' + (post.replyCount || 0) + ' replies',
          onclick: function () {
            state.open[id] = !state.open[id];
            if (state.open[id] && !state.replies[id]) loadReplies(id);
            renderFeed();
          }
        }),
        h('span', { class: 'post-stat is-muted', 'data-views': id, title: 'Views from visitors this week', text: '👁 ' + (post.views || 0) }),
        h('button', {
          type: 'button', class: 'post-stat', text: 'Reply',
          onclick: function () {
            state.replyForm[id] = !state.replyForm[id];
            state.open[id] = true;
            if (!state.replies[id]) loadReplies(id);
            renderFeed();
          }
        }),
        post.mine ? h('button', {
          type: 'button', class: 'post-stat is-danger', text: 'Delete',
          onclick: function () { removePost(post); }
        }) : null
      ]);

      return h('article', { class: 'post-card' + (media ? ' post-card--media' : ''), 'data-post': id }, [
        h('div', { class: 'post-card-head' }, [
          h('span', { class: 'post-card-avatar', 'aria-hidden': 'true', text: initial(post.handle) }),
          h('div', { class: 'post-card-who' }, [
            h('b', { text: post.handle || 'Guest' }),
            h('time', { datetime: post.createdAt || '', title: absolute(post.createdAt), text: ago(post.createdAt) })
          ]),
          h('button', {
            type: 'button', class: 'post-card-report', title: 'Report this post',
            'aria-label': 'Report this post', text: '⚑ Report',
            onclick: function () { reportPost(post); }
          })
        ]),
        media,
        h('p', { class: 'post-card-body', text: post.body || '' }),
        (link || tagNodes.length) ? h('div', { class: 'post-card-foot' }, [link].concat(tagNodes)) : null,
        reactions,
        stats,
        thread,
        replyForm
      ]);
    }

    function renderFeed() {
      list.textContent = '';
      var posts = sorted();
      if (!posts.length) {
        list.appendChild(h('p', { class: 'comm-hint', text: state.loaded ? 'No posts yet — the first one is yours.' : 'Loading…' }));
        return;
      }
      posts.forEach(function (post) { list.appendChild(card(post)); });
    }

    function loadReplies(id) {
      state.replies[id] = state.replies[id] || null;
      api('/api/replies?post=' + encodeURIComponent(id)).then(function (data) {
        state.replies[id] = (data && data.replies) || [];
        var post = state.posts.filter(function (p) { return p.id === id; })[0];
        if (post && state.replies[id].length > (post.replyCount || 0)) post.replyCount = state.replies[id].length;
        renderFeed();
      }).catch(function () {
        state.replies[id] = [];
        renderFeed();
      });
    }

    function reportPost(post) {
      api('/api/report', {
        method: 'POST',
        body: { targetType: 'post', targetId: post.id, reason: 'user' }
      }).then(function (data) {
        if (data && data.own) {
          setStatus(status, 'That is your own post — use Delete if you want it gone.', true);
          return;
        }
        setStatus(status, 'Reported. Three reports hide a post for everyone.');
        if (data && data.hidden) {
          state.posts = state.posts.filter(function (p) { return p.id !== post.id; });
          renderFeed();
        }
      }).catch(function (err) {
        setStatus(status, err.message || 'Could not send that report.', true);
      });
    }

    function removePost(post) {
      if (!window.confirm('Delete this post? Replies to it go too.')) return;
      api('/api/remove', { method: 'POST', body: { targetType: 'post', targetId: post.id } }).then(function () {
        state.posts = state.posts.filter(function (p) { return p.id !== post.id; });
        renderFeed();
        setStatus(status, 'Deleted.');
      }).catch(function (err) {
        setStatus(status, err.message || 'Could not delete that post.', true);
      });
    }

    qa('[data-sort]').forEach(function (button) {
      button.addEventListener('click', function () {
        state.sort = button.getAttribute('data-sort') === 'top' ? 'top' : 'recent';
        qa('[data-sort]').forEach(function (other) {
          other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
        });
        renderFeed();
      });
    });

    if (refresh) refresh.addEventListener('click', loadFeed);

    paintTags();
    paintCounter();
    loadFeed();

    if (!remote()) {
      setStatus(status, 'This build is not connected to the community API, so the feed cannot load.', true);
    }
  }

  /* Auto ads can put a fixed anchor over the composer or the last chat row.
     Measure it into custom properties so the page can keep a scroll-safe gap
     without hiding the unit. */
  function guardAdAnchor() {
    function measure() {
      var top = 0, bottom = 0;
      var nodes = document.querySelectorAll('ins.adsbygoogle');
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var cs = window.getComputedStyle(node);
        if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
        var r = node.getBoundingClientRect();
        if (r.width < 24 || r.height < 24) continue;
        if (r.top <= 0) top = Math.max(top, Math.round(r.bottom));
        else if (r.bottom >= window.innerHeight - 1) bottom = Math.max(bottom, Math.round(window.innerHeight - r.top));
      }
      document.documentElement.style.setProperty('--dih-anchor-top', top + 'px');
      document.documentElement.style.setProperty('--dih-anchor-bottom', bottom + 'px');
    }
    measure();
    window.addEventListener('resize', measure);
    var tries = 0;
    var timer = setInterval(function () {
      measure();
      if (++tries > 12) clearInterval(timer);
    }, 800);
  }

  function boot() {
    guardAdAnchor();
    var page = document.body.dataset ? document.body.dataset.dihCommunityPage : '';
    if (page === 'chat') initChat();
    else if (page === 'post') initPosts();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
