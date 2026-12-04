/* Digital Infohub — one reaction model for every surface.

   The posting feed (/community/post) and the homepage community block both
   render and toggle the same three reactions. This file owns the kinds, the
   anonymous token, the optimistic toggle (with its one-tap-at-a-time guard) and
   the DOM painting; the two clients only build the markup and call in.

   Server contract (community-api/worker.js):
     POST /api/react {postId, kind} -> {added, counts:{like,fire,idea}, reacted:[]}
     GET  /api/posts                -> each post carries {reactions, reacted}

   No account, no cookie: the token is a random local value the server only sees
   as a SHA-256 hash. Reading the feed does not mint one (token(false)); a tap
   does (token(true)).
*/
(function (global) {
  'use strict';

  const LANG_WORDS = {
    en: { like: 'Helpful', fire: 'Fire', idea: 'Idea', group: 'React to this post', one: ' reaction', many: ' reactions' },
    zh: { like: '有用', fire: '热度', idea: '点子', group: '为这条帖子表态', one: ' 个反应', many: ' 个反应' },
    ja: { like: '役に立つ', fire: '熱い', idea: 'アイデア', group: 'この投稿に反応する', one: ' 件の反応', many: ' 件の反応' },
    de: { like: 'Hilfreich', fire: 'Stark', idea: 'Idee', group: 'Auf diesen Beitrag reagieren', one: ' Reaktion', many: ' Reaktionen' },
    ko: { like: '도움됨', fire: '핫함', idea: '아이디어', group: '이 게시물에 반응하기', one: '개 반응', many: '개 반응' }
  };
  function words() {
    var code = (document.documentElement.getAttribute('data-lang') || 'en').slice(0, 2);
    return LANG_WORDS[code] || LANG_WORDS.en;
  }
  var KINDS = [
    { kind: 'like', icon: '👍', label: 'Helpful' },
    { kind: 'fire', icon: '🔥', label: 'Fire' },
    { kind: 'idea', icon: '💡', label: 'Idea' }
  ];
  var TOKEN_KEY = 'dih_community_token';
  var pending = {};

  function cfg() { return global.DIH_COMMUNITY_CONFIG || {}; }

  function base() {
    var value = String(cfg().apiBase || '');
    return /^https?:\/\//.test(value) ? value.replace(/\/$/, '') : '';
  }

  function randomId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  /* Same key and shape as the chat and posting code, so one visitor is one
     person on every surface. */
  function token(create) {
    var value = '';
    try { value = global.localStorage.getItem(TOKEN_KEY) || ''; } catch (e) {}
    if (/^[A-Za-z0-9_-]{16,128}$/.test(value)) return value;
    if (!create) return '';
    value = randomId() + randomId() + randomId();
    try { global.localStorage.setItem(TOKEN_KEY, value); } catch (e) {}
    return value;
  }

  function kinds() { return KINDS.map(function (k) { return k.kind; }); }

  function ensure(post) {
    var counts = post.reactions || (post.reactions = {});
    KINDS.forEach(function (k) {
      if (typeof counts[k.kind] !== 'number') counts[k.kind] = 0;
    });
    if (!Array.isArray(post.reacted)) post.reacted = [];
    return counts;
  }

  function count(post, kind) {
    return (post && post.reactions && Number(post.reactions[kind])) || 0;
  }

  function total(post) {
    return KINDS.reduce(function (sum, k) { return sum + count(post, k.kind); }, 0);
  }

  function has(post, kind) {
    return !!(post && Array.isArray(post.reacted) && post.reacted.indexOf(kind) > -1);
  }

  function label(kind) {
    var hit = words()[kind];
    if (hit) return hit;
    var fallback = KINDS.filter(function (k) { return k.kind === kind; })[0];
    return fallback ? fallback.label : kind;
  }

  function aria(post, kind) {
    var n = count(post, kind);
    var w = words();
    return label(kind) + ', ' + n + (n === 1 ? w.one : w.many);
  }

  function apply(post, data) {
    if (data && data.counts) {
      post.reactions = data.counts;
      post.reacted = Array.isArray(data.reacted) ? data.reacted : [];
    }
    ensure(post);
    return post;
  }

  function request(postId, kind) {
    if (!base()) return Promise.reject(new Error('The community API is not configured.'));
    return global.fetch(base() + '/api/react', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-DIH-Session': token(true) },
      body: JSON.stringify({ postId: postId, kind: kind }),
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) {
          throw new Error((data && data.error && data.error.message) || ('HTTP ' + res.status));
        }
        return data;
      });
    });
  }

  /* Paint the tap immediately, then take the server's numbers as truth. A
     second tap on the same reaction waits for the first to finish, so two
     responses cannot land out of order and leave the button lying. */
  function toggle(post, kind) {
    var key = post.id + ':' + kind;
    if (pending[key]) return Promise.resolve(null);
    pending[key] = true;
    var counts = ensure(post);
    var on = has(post, kind);
    post.reacted = on
      ? post.reacted.filter(function (k) { return k !== kind; })
      : post.reacted.concat(kind);
    counts[kind] = Math.max(0, counts[kind] + (on ? -1 : 1));
    return request(post.id, kind).then(function (data) {
      apply(post, data);
      delete pending[key];
      return data;
    }, function (err) {
      counts[kind] = Math.max(0, counts[kind] + (on ? 1 : -1));
      post.reacted = on
        ? post.reacted.concat(kind)
        : post.reacted.filter(function (k) { return k !== kind; });
      delete pending[key];
      throw err;
    });
  }

  function paint(button, post) {
    if (!button) return;
    var attr = button.getAttribute('data-react') || '';
    var kind = attr.split(':')[1];
    if (!kind) return;
    var on = has(post, kind);
    button.classList.toggle('is-on', on);
    button.setAttribute('aria-pressed', on ? 'true' : 'false');
    button.setAttribute('aria-label', aria(post, kind));
    var n = button.querySelector('[data-count]');
    if (n) n.textContent = String(count(post, kind));
  }

  function paintScope(root, post) {
    if (!root || !post) return;
    var scope = root.querySelector('[data-post="' + post.id + '"]');
    if (!scope) return;
    var buttons = scope.querySelectorAll('[data-react]');
    Array.prototype.forEach.call(buttons, function (button) { paint(button, post); });
  }

  /* Both surfaces render the same three buttons; only the material differs
     (HTML string on the homepage, DOM nodes in the feed). One spec keeps them
     from drifting in aria, pressed state or count markup. */
  function buttonSpec(post, kind) {
    var on = has(post, kind);
    return {
      kind: kind,
      on: on,
      icon: label(kind) && KINDS.filter(function (k) { return k.kind === kind; })[0].icon,
      aria: aria(post, kind),
      title: label(kind),
      count: count(post, kind)
    };
  }

  function html(post, opts) {
    opts = opts || {};
    var group = opts.group || 'dih-react';
    var button = opts.button || 'dih-react-btn';
    return '<div class="' + group + '" role="group" aria-label="' + words().group + '">' +
      KINDS.map(function (k) {
        var b = buttonSpec(post, k.kind);
        return '<button type="button" class="' + button + (b.on ? ' is-on' : '') + '"' +
          ' data-react="' + post.id + ':' + b.kind + '"' +
          ' aria-pressed="' + (b.on ? 'true' : 'false') + '"' +
          ' aria-label="' + b.aria + '">' +
          '<span aria-hidden="true">' + b.icon + '</span>' +
          '<span class="dih-react-n" data-count>' + b.count + '</span></button>';
      }).join('') + '</div>';
  }

  function nodes(post, h, opts) {
    opts = opts || {};
    var button = opts.button || 'dih-react-btn';
    return KINDS.map(function (k) {
      var b = buttonSpec(post, k.kind);
      return h('button', {
        type: 'button',
        class: button + (b.on ? ' is-on' : ''),
        'data-react': post.id + ':' + b.kind,
        'aria-pressed': b.on ? 'true' : 'false',
        title: b.title,
        'aria-label': b.aria
      }, [
        h('span', { 'aria-hidden': 'true', text: b.icon }),
        h('span', { class: 'dih-react-n', 'data-count': '', text: String(b.count) })
      ]);
    });
  }

  global.DIHReact = {
    KINDS: KINDS,
    kinds: kinds,
    token: token,
    base: base,
    ensure: ensure,
    count: count,
    total: total,
    has: has,
    label: label,
    aria: aria,
    apply: apply,
    request: request,
    toggle: toggle,
    paint: paint,
    paintScope: paintScope,
    html: html,
    nodes: nodes
  };
})(window);
