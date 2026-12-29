/* Digital Infohub — the homepage's single social stream.

   Community posts, live-lounge lines and the two newest blog stories share one
   vertical list. The feed fetches only after the page is interactive; the
   personalized feed below it stays owned by assets/hub-feed.js. Reactions reuse
   assets/dih-reactions.js so a tap means the same thing here and on
   /community/post. */
(function () {
  'use strict';

  var host = document.getElementById('homeStream');
  if (!host) return;

  var CFG = window.DIH_COMMUNITY_CONFIG || {};
  var BASE = /^https?:\/\//.test(String(CFG.apiBase || ''))
    ? String(CFG.apiBase).replace(/\/$/, '')
    : '';
  var ROOMS = [
    { id: 'general', label: 'General' },
    { id: 'ai-tech', label: 'AI & Tech' },
    { id: 'tools-and-workflows', label: 'Tools & Workflows' },
    { id: 'markets', label: 'Markets' },
    { id: 'games-and-vr', label: 'Games & 3D/VR' }
  ];
  var REACT = window.DIReact || window.DIHReact;
  var state = {
    posts: [],
    chatAll: [],
    chatTop: [],
    loaded: false,
    loading: false
  };
  var timer = null;

  /* ---------------------------------------------------------------- language */
  var LANG = 'en';
  try { LANG = String(localStorage.getItem('dih_lang') || 'en').slice(0, 2); } catch (e) {}
  /* Flow copy follows the header switcher. Room and author names are content
     and stay as written; section headings are painted by assets/home-lang.js. */
  var STR = {
    en: {
      openFeed: 'Open feed →', community: 'Community', share: '↗ Share', story: 'Story',
      readStory: 'Read the story →', liveLounge: 'Live lounge', joinRoom: 'Join room →',
      replyIn: 'Reply in', fallback: 'The community is quiet right now. Start the first conversation, or browse the latest stories.',
      fallbackCta: 'Share something →', pillPost: 'New post in Community', pillIdle: 'The lounge is open — say hello',
      chatOne: '1 new message in Chat', chatMany: '{n} new messages in Chat', chatMany9: 'New messages in Chat',
      copied: 'Link copied — send it anywhere.', reactFail: 'Could not save that reaction — try again.',
      now: 'now', sharePost: 'A post by {name} on Digital Infohub'
    },
    ja: {
      openFeed: 'フィードを開く →', community: 'コミュニティ', share: '↗ 共有', story: 'ストーリー',
      readStory: '記事を読む →', liveLounge: 'ライブラウンジ', joinRoom: 'ルームに参加 →',
      replyIn: '返信する', fallback: '今はコミュニティが静かです。最初の会話を始めるか、最新のストーリーをご覧ください。',
      fallbackCta: '投稿する →', pillPost: 'コミュニティに新着投稿', pillIdle: 'ラウンジは開いています — 挨拶してみましょう',
      chatOne: 'チャットに新着メッセージ 1件', chatMany: 'チャットに新着メッセージ {n}件', chatMany9: 'チャットに新着メッセージ',
      copied: 'リンクをコピーしました — どこでも共有できます。', reactFail: 'リアクションを保存できませんでした。もう一度お試しください。',
      now: 'たった今', sharePost: '{name}さんの Digital Infohub 投稿'
    },
    zh: {
      openFeed: '打开动态 →', community: '社区', share: '↗ 分享', story: '故事',
      readStory: '阅读故事 →', liveLounge: '实时聊天室', joinRoom: '加入房间 →',
      replyIn: '回复', fallback: '社区现在很安静。开始第一段对话，或阅读最新故事。',
      fallbackCta: '发布内容 →', pillPost: '社区有新帖子', pillIdle: '聊天室开放中 — 来打个招呼',
      chatOne: '聊天室有 1 条新消息', chatMany: '聊天室有 {n} 条新消息', chatMany9: '聊天室有新消息',
      copied: '链接已复制 — 可发送到任何地方。', reactFail: '无法保存该反应，请重试。',
      now: '刚刚', sharePost: '{name} 在 Digital Infohub 的帖子'
    },
    de: {
      openFeed: 'Feed öffnen →', community: 'Community', share: '↗ Teilen', story: 'Geschichte',
      readStory: 'Geschichte lesen →', liveLounge: 'Live-Lounge', joinRoom: 'Raum beitreten →',
      replyIn: 'Antworten in', fallback: 'Die Community ist gerade ruhig. Starte das erste Gespräch oder lies die neuesten Geschichten.',
      fallbackCta: 'Etwas teilen →', pillPost: 'Neuer Beitrag in der Community', pillIdle: 'Die Lounge ist offen — sag Hallo',
      chatOne: '1 neue Nachricht im Chat', chatMany: '{n} neue Nachrichten im Chat', chatMany9: 'Neue Nachrichten im Chat',
      copied: 'Link kopiert — überall teilbar.', reactFail: 'Reaktion konnte nicht gespeichert werden — bitte erneut versuchen.',
      now: 'gerade', sharePost: 'Ein Beitrag von {name} auf Digital Infohub'
    },
    ko: {
      openFeed: '피드 열기 →', community: '커뮤니티', share: '↗ 공유', story: '스토리',
      readStory: '이야기 읽기 →', liveLounge: '라이브 라운지', joinRoom: '방 참여 →',
      replyIn: '답장하기', fallback: '지금은 커뮤니티가 조용합니다. 첫 대화를 시작하거나 최신 이야기를 읽어 보세요.',
      fallbackCta: '글 올리기 →', pillPost: '커뮤니티에 새 글', pillIdle: '라운지가 열려 있어요 — 인사해 보세요',
      chatOne: '채팅에 새 메시지 1개', chatMany: '채팅에 새 메시지 {n}개', chatMany9: '채팅에 새 메시지',
      copied: '링크를 복사했습니다 — 어디든 보내세요.', reactFail: '반응을 저장하지 못했습니다. 다시 시도해 주세요.',
      now: '방금', sharePost: 'Digital Infohub의 {name}님 글'
    }
  };
  if (!STR[LANG]) LANG = 'en';
  function t(key) {
    var table = STR[LANG] || STR.en;
    return table[key] != null ? table[key] : STR.en[key];
  }

  /* ------------------------------------------------------------------ helpers */
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function clip(text, max) {
    var s = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
    return s.length > max ? s.slice(0, max - 1) + '…' : s;
  }

  function ago(iso) {
    var then = Date.parse(iso);
    if (!then || isNaN(then)) return '';
    var secs = Math.max(0, Math.round((Date.now() - then) / 1000));
    if (secs < 60) return t('now');
    var mins = Math.round(secs / 60);
    if (mins < 60) return mins + 'm';
    var hours = Math.round(mins / 60);
    if (hours < 24) return hours + 'h';
    var days = Math.round(hours / 24);
    if (days < 30) return days + 'd';
    return Math.round(days / 30) + 'mo';
  }

  function views(value) {
    var n = Number(value) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1).replace(/\.0$/, '') + 'm';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return String(n);
  }

  function roomLabel(id) {
    for (var i = 0; i < ROOMS.length; i += 1) {
      if (ROOMS[i].id === id) return ROOMS[i].label;
    }
    return 'General';
  }

  function toast(message) {
    if (typeof window.dihToast === 'function') {
      window.dihToast(message);
      return;
    }
    var el = document.getElementById('homeStreamToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'homeStreamToast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;top:calc(var(--dih-head-h,64px) + 14px);transform:translateX(-50%);z-index:2600;padding:9px 14px;border-radius:999px;background:rgba(12,18,30,.96);color:#fff;font:600 12px/1.3 Inter,system-ui,sans-serif;border:1px solid rgba(255,255,255,.14);box-shadow:0 12px 40px rgba(0,0,0,.35);pointer-events:none';
      document.body.appendChild(el);
    }
    el.textContent = message;
    clearTimeout(el._timer);
    el._timer = setTimeout(function () { el.remove(); }, 2600);
  }

  function api(path) {
    if (!BASE) return Promise.reject(new Error('community api not configured'));
    var headers = { Accept: 'application/json' };
    var token = REACT && REACT.token ? REACT.token(false) : '';
    if (token) headers['X-DIH-Session'] = token;
    return fetch(BASE + path, {
      headers: headers,
      credentials: 'omit',
      cache: 'no-store'
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  /* -------------------------------------------------------------------- data */
  function loadPosts() {
    return api('/api/posts?limit=8').then(function (data) {
      return ((data && data.posts) || []).filter(function (post) {
        return !/^test\s*post\b/i.test(String((post && post.body) || '').trim());
      }).slice(0, 2);
    }).catch(function () {
      return [];
    });
  }

  function loadChat() {
    return Promise.all(ROOMS.map(function (room) {
      return api('/api/chat?channel=' + encodeURIComponent(room.id) + '&limit=3')
        .then(function (data) {
          return ((data && data.messages) || []).map(function (message) {
            return {
              channel: room.id,
              handle: message.handle || 'Guest',
              body: message.body || '',
              createdAt: message.createdAt
            };
          });
        })
        .catch(function () {
          return [];
        });
    })).then(function (lists) {
      var all = [];
      lists.forEach(function (list) { all = all.concat(list); });
      all.sort(function (a, b) {
        return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
      });
      /* Highlights should show two different rooms, never the same room twice. */
      var seen = {};
      var top = [];
      all.forEach(function (message) {
        if (top.length >= 2 || seen[message.channel]) return;
        seen[message.channel] = true;
        top.push(message);
      });
      return { all: all, top: top };
    });
  }

  function blogPosts() {
    var data = window.DIH_HOME_FEED;
    return (data && data.posts ? data.posts : []).slice(0, 2);
  }

  /* ------------------------------------------------------------------ markup */
  function postCard(post) {
    var media = '';
    if (post.mediaUrl) {
      media = /^video\//i.test(post.mediaType || '')
        ? '<video class="stream-media" src="' + esc(post.mediaUrl) + '" width="640" height="360" controls muted playsinline preload="metadata"></video>'
        : '<img class="stream-media" src="' + esc(post.mediaUrl) + '" alt="" width="640" height="360" loading="lazy" decoding="async">';
    }
    var tags = (post.tags || []).slice(0, 2).map(function (tag) {
      return '<a class="stream-tag" href="/community/post">#' + esc(tag) + '</a>';
    }).join('');
    var reactions = REACT
      ? REACT.html(post, { group: 'stream-react', button: 'stream-react-btn' })
      : '';
    return '<article class="stream-card is-post" data-post="' + esc(post.id) + '">' +
      '<div class="stream-head">' +
        '<span class="stream-avatar" aria-hidden="true">💬</span>' +
        '<span class="stream-who"><b>' + esc(post.handle || 'Guest') + '</b>' +
          '<span>' + esc(t('community')) + ' · ' + esc(ago(post.createdAt)) + '</span></span>' +
        '<a class="stream-open" href="/community/post">' + esc(t('openFeed')) + '</a>' +
      '</div>' +
      '<div class="stream-body">' + media +
        '<p>' + esc(clip(post.body, 300)) + '</p>' +
        (tags ? '<div class="stream-tags">' + tags + '</div>' : '') +
      '</div>' +
      '<div class="stream-actions">' + reactions +
        '<span class="stream-stat">💬 ' + Number(post.replyCount || 0) + '</span>' +
        '<span class="stream-stat">👁 ' + esc(views(post.views)) + '</span>' +
        '<button type="button" class="stream-share" data-stream-share data-share-url="/community/post" data-share-title="' +
          esc(t('sharePost').replace('{name}', post.handle || 'Guest')) + '">' + esc(t('share')) + '</button>' +
      '</div>' +
    '</article>';
  }

  function blogCard(post) {
    var url = post.link || '/blog';
    var external = /^https?:/i.test(url);
    var attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return '<article class="stream-card is-blog">' +
      '<a class="stream-media-link" href="' + esc(url) + '"' + attrs + ' aria-label="' + esc(post.title) + '">' +
        '<figure class="stream-media"><img src="' + esc(post.image) + '" alt="" width="800" height="500" loading="lazy" decoding="async"></figure>' +
      '</a>' +
      '<div class="stream-body">' +
        '<div class="stream-kicker"><b>' + (post.sponsored ? 'Sponsored' : esc(t('story'))) + '</b><span>' + esc(post.tag || 'Blog') + ' · ' + esc(post.date || '') + '</span></div>' +
        '<h3><a href="' + esc(url) + '"' + attrs + '>' + esc(post.title) + '</a></h3>' +
        '<p>' + esc(post.excerpt || '') + '</p>' +
      '</div>' +
      '<div class="stream-actions">' +
        '<a class="stream-read" href="' + esc(url) + '"' + attrs + '>' + esc(t('readStory')) + '</a>' +
        '<button type="button" class="stream-share" data-stream-share data-share-url="' + esc(url) + '" data-share-title="' +
          esc(post.title) + '">↗ Share</button>' +
      '</div>' +
    '</article>';
  }

  function chatCard(message) {
    var url = '/community/chat#' + encodeURIComponent(message.channel || 'general');
    return '<article class="stream-card is-chat">' +
      '<div class="stream-head">' +
        '<span class="stream-avatar" aria-hidden="true">💬</span>' +
        '<span class="stream-who"><b>#' + esc(roomLabel(message.channel)) + '</b>' +
          '<span>' + esc(t('liveLounge')) + ' · ' + esc(ago(message.createdAt)) + '</span></span>' +
        '<a class="stream-open" href="' + url + '">' + esc(t('joinRoom')) + '</a>' +
      '</div>' +
      '<div class="stream-body">' +
        '<p class="stream-quote">“' + esc(clip(message.body, 240)) + '”</p>' +
        '<span class="stream-handle">— ' + esc(message.handle || 'Guest') + '</span>' +
      '</div>' +
      '<div class="stream-actions">' +
        '<a class="stream-read" href="' + url + '">' + esc(t('replyIn')) + ' #' + esc(roomLabel(message.channel)) + ' →</a>' +
        '<button type="button" class="stream-share" data-stream-share data-share-url="' + esc(url) + '" data-share-title="' +
          esc('#' + roomLabel(message.channel) + ' on Digital Infohub') + '">↗ Share</button>' +
      '</div>' +
    '</article>';
  }

  function fallbackHTML() {
    return '<div class="stream-fallback"><p>' + esc(t('fallback')) + '</p>' +
      '<a class="dih-btn dih-btn-primary" href="/community/post">' + esc(t('fallbackCta')) + '</a></div>';
  }

  function render() {
    var posts = state.posts;
    var chats = state.chatTop;
    var blogs = blogPosts();
    var cards = [];
    var max = Math.max(posts.length, chats.length, blogs.length);
    for (var i = 0; i < max; i += 1) {
      if (posts[i]) cards.push(postCard(posts[i]));
      if (blogs[i]) cards.push(blogCard(blogs[i]));
      if (chats[i]) cards.push(chatCard(chats[i]));
    }
    host.innerHTML = cards.length ? cards.join('') : fallbackHTML();
    host.setAttribute('aria-busy', 'false');
    paintActivity();
  }

  /* --------------------------------------------------------- activity pill */
  function paintActivity() {
    var box = document.getElementById('homeActivity');
    var text = document.getElementById('homeActivityText');
    var link = document.getElementById('homeActivityLink');
    if (!box || !text || !link) return;

    var dismissed = false;
    try {
      dismissed = sessionStorage.getItem('dih_activity_dismissed') === '1';
    } catch (e) {}
    if (dismissed) {
      box.hidden = true;
      return;
    }
    if (!state.posts.length && !state.chatAll.length) {
      box.hidden = true;
      return;
    }

    var freshChat = state.chatAll.filter(function (message) {
      var then = Date.parse(message.createdAt);
      return then && Date.now() - then < 86400000;
    }).length;
    var latestPost = state.posts[0];
    var latestAt = latestPost ? Date.parse(latestPost.createdAt) : 0;

    if (freshChat > 0) {
      text.textContent = freshChat > 9
        ? t('chatMany9')
        : (freshChat === 1 ? t('chatOne') : t('chatMany').replace('{n}', freshChat));
      link.href = '/community/chat';
    } else if (latestAt && Date.now() - latestAt < 259200000) {
      text.textContent = t('pillPost');
      link.href = '/community/post';
    } else {
      text.textContent = t('pillIdle');
      link.href = '/community/chat';
    }
    box.hidden = false;
  }

  function dismissActivity() {
    var box = document.getElementById('homeActivity');
    if (!box) return;
    box.hidden = true;
    var slot = box.parentNode;
    if (slot) slot.classList.add('is-dismissed');
    try {
      sessionStorage.setItem('dih_activity_dismissed', '1');
    } catch (e) {}
  }

  /* ---------------------------------------------------------------- sharing */
  function shareLink(url, title) {
    var absolute = url;
    try {
      absolute = new URL(url, location.href).href;
    } catch (e) {}
    if (navigator.share) {
      navigator.share({ title: title, url: absolute }).catch(function () {});
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(absolute).then(function () {
        toast(t('copied'));
      }, function () {
        window.prompt('Copy this link', absolute);
      });
      return;
    }
    window.prompt('Copy this link', absolute);
  }

  /* ---------------------------------------------------------------- events */
  function findPost(id) {
    for (var i = 0; i < state.posts.length; i += 1) {
      if (String(state.posts[i].id) === String(id)) return state.posts[i];
    }
    return null;
  }

  host.addEventListener('click', function (event) {
    if (!event.target || !event.target.closest) return;

    var react = event.target.closest('[data-react]');
    if (react) {
      event.preventDefault();
      if (!REACT) return;
      var bits = String(react.getAttribute('data-react') || '').split(':');
      var post = findPost(bits[0]);
      if (!post) return;
      react.setAttribute('aria-busy', 'true');
      REACT.paintScope(host, post);
      REACT.toggle(post, bits[1]).then(function () {
        REACT.paintScope(host, post);
      }, function () {
        REACT.paintScope(host, post);
        toast(t('reactFail'));
      }).then(function () {
        react.removeAttribute('aria-busy');
      });
      return;
    }

    var share = event.target.closest('[data-stream-share]');
    if (share) {
      event.preventDefault();
      shareLink(
        share.getAttribute('data-share-url') || location.href,
        share.getAttribute('data-share-title') || 'Digital Infohub'
      );
    }
  });

  /* ------------------------------------------------------------------- boot */
  function schedule() {
    clearInterval(timer);
    if (!state.loaded) return;
    timer = setInterval(function () {
      if (!document.hidden) refresh();
    }, 120000);
  }

  function load() {
    if (state.loading) return;
    state.loading = true;
    if (!state.loaded) host.setAttribute('aria-busy', 'true');
    Promise.all([loadPosts(), loadChat()]).then(function (result) {
      state.posts = result[0] || [];
      state.chatAll = (result[1] && result[1].all) || [];
      state.chatTop = (result[1] && result[1].top) || [];
      state.loaded = true;
      state.loading = false;
      render();
      schedule();
    });
  }

  function refresh() {
    if (state.loading) return;
    state.loaded = false;
    load();
  }

  /* A Settings link can land on /#homeFeed before this lazy stream and the
     live desks have settled. Native hash scrolling runs too early, so keep a
     short, cancellable correction window (one owner for routed feed visits). */
  function alignFeedFromHash() {
    if (location.hash !== '#homeFeed') return;
    var feed = document.getElementById('homeFeed');
    if (!feed) return;
    var cancelled = false;
    var header = document.querySelector('.dih-header');
    var ticker = document.querySelector('.dih-ticker');
    var offset = (header ? header.offsetHeight : 0) + (ticker ? ticker.offsetHeight : 0) + 12;
    function stop() { cancelled = true; }
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    window.addEventListener('pointerdown', stop, { once: true });
    var tries = 0;
    var settledY = null;
    var root = document.documentElement;
    function align() {
      if (cancelled) return;
      var top = feed.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop || 0) - offset;
      settledY = Math.max(0, top);
      // The site uses scroll-behavior:smooth. A routed visit should land on the
      // feed, not animate through two screens, so jump for this correction.
      var previous = root.style.scrollBehavior;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, Math.max(0, top));
      root.style.scrollBehavior = previous;
      if (++tries < 4) setTimeout(align, 300);
    }
    setTimeout(align, 120);
    // The browser's own smooth hash scroll can still be animating when the
    // correction window ends, which lands the feed flush under the ticker.
    // Settle it once after that animation has finished.
    setTimeout(function () {
      if (cancelled) return;
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      /* A scrollbar drag or an assistive-tech scroll fires none of the events
         above; if the reader has left the landing, leave them where they are. */
      if (settledY != null && Math.abs(y - settledY) > 40) return;
      align();
    }, 1900);
  }

  function boot() {
    var close = document.getElementById('homeActivityClose');
    if (close) close.addEventListener('click', dismissActivity);
    alignFeedFromHash();

    // A routed feed visit is an explicit intent: do not make the visitor wait
    // for the idle slot, because the browser's native hash jump runs first.
    if (location.hash === '#homeFeed') {
      load();
    } else if ('requestIdleCallback' in window) {
      window.requestIdleCallback(load, { timeout: 1800 });
    } else {
      window.setTimeout(load, 700);
    }

    document.addEventListener('dih:community', refresh);
    document.addEventListener('dih:langchange', function (event) {
      var next = String((event && event.detail && event.detail.lang) || 'en').slice(0, 2);
      LANG = STR[next] ? next : 'en';
      if (state.loaded) render();
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && state.loaded) refresh();
    });
    window.addEventListener('pagehide', function () {
      clearInterval(timer);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
