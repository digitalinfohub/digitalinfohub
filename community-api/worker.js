/* Digital Infohub — community API (Cloudflare Worker, deployable with Sites).

   One job: make the homepage community real. Posts, replies and Hub Lounge
   messages are shared by every visitor, with no accounts and no tracking.

   Storage
     D1  (env.DB)     posts (incl. replies), messages, reactions, reports,
                      views, ip salts, rate-limit hits
     R2  (env.FILES)  images (WebP) and video (MP4/WebM)

   Identity
     The browser keeps a random token in localStorage and sends it as
     X-DIH-Session. The server stores only SHA-256(token), so the database never
     holds anything that could be replayed as somebody's identity. A handle is
     display-only and untrusted.

   Privacy of the per-connection ceilings
     Per-IP rate limits need to remember connections for a few minutes, so the
     Worker hashes the address with a random salt that is generated once a day
     and stored in D1. Yesterday's salt is deleted, so the stored digests cannot
     be linked across days and cannot be reversed by brute force over the IPv4
     space. If no address header is present the per-IP ceiling is simply skipped
     rather than lumping every anonymous request together.

   Safety rails (enforced here, not just in the page)
     - links must be plain https; userinfo, IP-literal hosts and non-https
       schemes are refused
     - text length caps, tag allowlist, channel allowlist, one reply level
     - 5 posts/hour, 12 replies/hour, 1 chat message/3 s and 20/minute per
       session, plus looser per-IP ceilings; media 10/hour; a view counts once
       per session. Duplicate bodies within 10 minutes are refused
     - one-tap reactions (get a reaction in the table only once per session,
       toggled off by a second tap)
     - three distinct reports hide an item; authors cannot hide their own
       content by reporting it, but may delete it outright */

const MAX_POST = 500;
const MAX_REPLY = 400;
const MAX_CHAT = 400;
const MAX_MEDIA_BYTES = 18 * 1024 * 1024;
const MAX_HANDLE = 24;
const MAX_LINK = 400;
const HIDE_AT = 3;

/* The five rooms the homepage, /community/chat and /community/post share.
   Older rows used the first-release room names; ensureSchema() re-points them. */
const CHANNELS = ['general', 'ai-tech', 'tools-and-workflows', 'markets', 'games-and-vr'];
const TAGS = ['TechTips', 'AI', 'Markets', 'Tools', 'Games', 'CreativeStudio', 'JapanDesk', 'GameDev', 'Showcase', 'Question'];

/* One tap per reaction, three to choose from. Kept small on purpose: a feed
   with twenty emoji is a feed nobody uses. */
const REACTIONS = ['like', 'fire', 'idea'];

const ORIGINS = [
  /^https:\/\/(www\.)?digitalinfohub\.net$/,
  /^https:\/\/digitalinfohub\.github\.io$/,
  /^https:\/\/[a-z0-9-]+\.(agent37\.app|freebuff\.page|freebuff\.site)$/,
  /^https:\/\/[a-z0-9-]+\.preview\.freebuff\.com$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?$/
];

/* ------------------------------------------------------------------ helpers */

function corsFor(origin) {
  const ok = !!origin && ORIGINS.some((re) => re.test(origin));
  return {
    'Access-Control-Allow-Origin': ok ? origin : 'https://digitalinfohub.net',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-DIH-Session',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff'
  };
}

function json(data, status, cors, extra) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: {
      ...cors,
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extra || {})
    }
  });
}

function fail(cors, status, code, message) {
  return json({ error: { code, message: message || code } }, status, cors);
}

function clean(text) {
  return String(text == null ? '' : text)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '')
    .replace(/[\u202a-\u202e\u2066-\u2069]/g, '')
    .trim();
}

/* Any normal https page is fine to share; what is refused is everything that
   can smuggle a destination past the reader: other schemes, embedded
   credentials, IP-literal hosts and bare hostnames. */
function linkOk(link) {
  if (!link || link.length > MAX_LINK) return false;
  let url;
  try { url = new URL(link); } catch (e) { return false; }
  if (url.protocol !== 'https:') return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (!host || !host.includes('.')) return false;
  if (!/^[a-z0-9.-]+$/.test(host)) return false;
  if (/^\d+(\.\d+){3}$/.test(host)) return false;
  if (host.startsWith('[') || host.includes(':')) return false;
  return true;
}

function linksIn(text) {
  return String(text || '').match(/https?:\/\/[^\s<>"']+/gi) || [];
}

function safeHandle(value) {
  const raw = clean(value).replace(/[<>"'`]/g, '');
  const trimmed = raw.slice(0, MAX_HANDLE).trim();
  if (!trimmed) return 'Guest';
  return trimmed;
}

async function sha256(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function identity(request) {
  const token = request.headers.get('X-DIH-Session') || '';
  if (!/^[A-Za-z0-9_-]{16,128}$/.test(token)) return null;
  return { hash: await sha256(token) };
}

function randomHex(bytes) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return Array.from(buf).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* ------------------------------------------------------------- salty IP keys */

let saltCache = { day: '', salt: '' };

async function dailySalt(env) {
  const day = new Date().toISOString().slice(0, 10);
  if (saltCache.day === day && saltCache.salt) return saltCache.salt;
  let row = await env.DB.prepare('SELECT salt FROM ip_salts WHERE day = ?').bind(day).first();
  if (!row) {
    await env.DB.prepare('INSERT OR IGNORE INTO ip_salts (day, salt) VALUES (?, ?)')
      .bind(day, randomHex(32)).run();
    row = await env.DB.prepare('SELECT salt FROM ip_salts WHERE day = ?').bind(day).first();
    /* Only today's salt is kept: yesterday's digests become unlinkable. */
    try { await env.DB.prepare('DELETE FROM ip_salts WHERE day < ?').bind(day).run(); } catch (e) {}
  }
  saltCache = { day, salt: row ? String(row.salt) : '' };
  return saltCache.salt;
}

/* Rate-limit bucket for a connection, or null when the edge gave us no address
   (then the per-connection ceiling is skipped, not shared with everyone). */
async function ipSubject(env, request) {
  const raw = String(
    request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || ''
  ).split(',')[0].trim();
  if (!raw) return null;
  const salt = await dailySalt(env);
  if (!salt) return null;
  return 'ip:' + (await sha256(salt + '|' + raw));
}

async function allowed(env, subject, action, windowMs, max) {
  if (!subject) return true;
  const now = Date.now();
  const row = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM hits WHERE subject = ? AND action = ? AND at > ?'
  ).bind(subject, action, now - windowMs).first();
  if (row && Number(row.n) >= max) return false;
  await env.DB.prepare('INSERT INTO hits (subject, action, at) VALUES (?, ?, ?)')
    .bind(subject, action, now).run();
  /* Keep the rate-limit ledger from growing forever: occasionally drop rows that
     no window can still look at. */
  if (Math.random() < 0.02) {
    try {
      await env.DB.prepare('DELETE FROM hits WHERE at < ?').bind(now - 48 * 3600 * 1000).run();
    } catch (e) {}
  }
  return true;
}

async function recentDuplicate(env, table, hash, body) {
  const row = await env.DB.prepare(
    `SELECT id FROM ${table} WHERE session_hash = ? AND body = ? AND created_at > ? LIMIT 1`
  ).bind(hash, body, Date.now() - 10 * 60 * 1000).first();
  return !!row;
}

/* ------------------------------------------------------------------- schema */

let schemaReady = false;

async function addColumn(env, table, name, type) {
  const info = await env.DB.prepare(`SELECT name FROM pragma_table_info('${table}')`).all();
  const have = (info.results || []).map((r) => r.name);
  if (have.indexOf(name) > -1) return;
  await env.DB.prepare(`ALTER TABLE ${table} ADD COLUMN ${name} ${type}`).run();
}

async function ensureSchema(env) {
  if (schemaReady) return;
  /* Tables first, then new columns on tables from the first release, and only
     then the indexes: an index on a column that has not been added yet would
     fail the whole batch and leave the database half-migrated. */
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      session_hash TEXT NOT NULL,
      handle TEXT NOT NULL,
      body TEXT NOT NULL,
      link TEXT,
      tags TEXT NOT NULL DEFAULT '[]',
      media_type TEXT,
      media_url TEXT,
      media_key TEXT,
      parent_id TEXT,
      views INTEGER NOT NULL DEFAULT 0,
      reply_count INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0,
      reports INTEGER NOT NULL DEFAULT 0
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_hash TEXT NOT NULL,
      handle TEXT NOT NULL,
      channel TEXT NOT NULL,
      body TEXT NOT NULL,
      link TEXT,
      media_type TEXT,
      media_url TEXT,
      media_key TEXT,
      created_at INTEGER NOT NULL,
      hidden INTEGER NOT NULL DEFAULT 0,
      reports INTEGER NOT NULL DEFAULT 0
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS reports (
      target_type TEXT NOT NULL,
      target_id TEXT NOT NULL,
      session_hash TEXT NOT NULL,
      reason TEXT,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (target_type, target_id, session_hash)
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS post_views (
      post_id TEXT NOT NULL,
      session_hash TEXT NOT NULL,
      at INTEGER NOT NULL,
      PRIMARY KEY (post_id, session_hash)
    )`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS reactions (
      post_id TEXT NOT NULL,
      session_hash TEXT NOT NULL,
      kind TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      PRIMARY KEY (post_id, session_hash, kind)
    )`),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS ip_salts (day TEXT PRIMARY KEY, salt TEXT NOT NULL)'),
    env.DB.prepare('CREATE TABLE IF NOT EXISTS hits (subject TEXT NOT NULL, action TEXT NOT NULL, at INTEGER NOT NULL)')
  ]);
  /* Databases created by the first release need the newer columns. */
  await addColumn(env, 'posts', 'parent_id', 'TEXT');
  await addColumn(env, 'posts', 'views', 'INTEGER NOT NULL DEFAULT 0');
  await addColumn(env, 'posts', 'reply_count', 'INTEGER NOT NULL DEFAULT 0');
  await addColumn(env, 'messages', 'media_type', 'TEXT');
  await addColumn(env, 'messages', 'media_url', 'TEXT');
  await addColumn(env, 'messages', 'media_key', 'TEXT');
  /* Rooms were renamed for the dedicated chat page; keep old messages visible
     instead of orphaning them under a channel the API now rejects. */
  await env.DB.batch([
    env.DB.prepare("UPDATE messages SET channel = 'ai-tech' WHERE channel = 'tech-and-tools'"),
    env.DB.prepare("UPDATE messages SET channel = 'tools-and-workflows' WHERE channel = 'creative-showcase'"),
    env.DB.prepare("UPDATE messages SET channel = 'general' WHERE channel = 'japan-and-travel'")
  ]);
  await env.DB.batch([
    env.DB.prepare('CREATE INDEX IF NOT EXISTS posts_feed ON posts (hidden, created_at)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS posts_replies ON posts (parent_id, created_at)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS messages_room ON messages (channel, hidden, created_at)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS reactions_post ON reactions (post_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS reactions_session ON reactions (session_hash, post_id)'),
    env.DB.prepare('CREATE INDEX IF NOT EXISTS hits_lookup ON hits (subject, action, at)')
  ]);
  schemaReady = true;
}

/* ------------------------------------------------------------------ shaping */

function postOut(row, viewerHash) {
  return {
    id: row.id,
    handle: row.handle,
    body: row.body,
    link: row.link || null,
    tags: (() => { try { return JSON.parse(row.tags || '[]'); } catch (e) { return []; } })(),
    mediaType: row.media_type || null,
    mediaUrl: row.media_url || null,
    parentId: row.parent_id || null,
    views: Number(row.views || 0),
    replyCount: Number(row.reply_count || 0),
    createdAt: new Date(Number(row.created_at)).toISOString(),
    reports: Number(row.reports || 0),
    reactions: { like: 0, fire: 0, idea: 0 },
    reacted: [],
    mine: !!viewerHash && row.session_hash === viewerHash
  };
}

/* Counts for a page of posts in two queries, not one per card. The `mine` list
   is what draws the pressed state, so a visitor sees their own taps. */
async function reactionMaps(env, ids, viewerHash) {
  const out = {};
  if (!ids.length) return out;
  const marks = ids.map(function () { return '?'; }).join(',');
  const empty = function () {
    const counts = {};
    REACTIONS.forEach(function (kind) { counts[kind] = 0; });
    return { counts: counts, mine: [] };
  };
  ids.forEach(function (id) { out[id] = empty(); });
  const grouped = await env.DB.prepare(
    `SELECT post_id, kind, COUNT(*) AS n FROM reactions WHERE post_id IN (${marks}) GROUP BY post_id, kind`
  ).bind(...ids).all();
  (grouped.results || []).forEach(function (row) {
    const slot = out[row.post_id];
    if (slot && REACTIONS.indexOf(row.kind) > -1) slot.counts[row.kind] = Number(row.n) || 0;
  });
  if (viewerHash) {
    const mine = await env.DB.prepare(
      `SELECT post_id, kind FROM reactions WHERE session_hash = ? AND post_id IN (${marks})`
    ).bind(viewerHash, ...ids).all();
    (mine.results || []).forEach(function (row) {
      if (out[row.post_id] && REACTIONS.indexOf(row.kind) > -1) out[row.post_id].mine.push(row.kind);
    });
  }
  return out;
}

function attachReactions(posts, maps) {
  return posts.map(function (post) {
    const slot = maps[post.id];
    if (!slot) return post;
    post.reactions = slot.counts;
    post.reacted = slot.mine;
    return post;
  });
}

function messageOut(row, viewerHash) {
  return {
    id: row.id,
    handle: row.handle,
    channel: row.channel,
    body: row.body,
    link: row.link || null,
    mediaType: row.media_type || null,
    mediaUrl: row.media_url || null,
    createdAt: new Date(Number(row.created_at)).toISOString(),
    mine: !!viewerHash && row.session_hash === viewerHash
  };
}

/* -------------------------------------------------------------------- media */

async function putMedia(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');

  const type = (request.headers.get('Content-Type') || '').split(';')[0].trim().toLowerCase();
  const ext = { 'image/webp': 'webp', 'video/mp4': 'mp4', 'video/webm': 'webm' }[type];
  if (!ext) return fail(cors, 400, 'media', 'Only WebP images and MP4/WebM video are accepted');

  const length = Number(request.headers.get('Content-Length') || 0);
  if (length && length > MAX_MEDIA_BYTES) return fail(cors, 413, 'media', 'File too large');

  if (!(await allowed(env, who.hash, 'media', 3600 * 1000, 10))) {
    return fail(cors, 429, 'rate', 'Ten uploads an hour. Try again later.');
  }

  const bytes = await request.arrayBuffer();
  if (!bytes.byteLength) return fail(cors, 400, 'media', 'Empty file');
  if (bytes.byteLength > MAX_MEDIA_BYTES) return fail(cors, 413, 'media', 'File too large');

  const key = crypto.randomUUID().replace(/-/g, '') + '.' + ext;
  await env.FILES.put(key, bytes, {
    httpMetadata: { contentType: type, cacheControl: 'public, max-age=31536000, immutable' },
    customMetadata: { session: who.hash.slice(0, 16) }
  });
  const origin = new URL(request.url).origin;
  return json({ url: origin + '/media/' + key, key, type }, 200, cors);
}

async function serveMedia(env, url, cors) {
  const key = url.pathname.slice('/media/'.length);
  if (!/^[a-f0-9]{16,64}\.(webp|mp4|webm)$/.test(key)) return new Response('Not found', { status: 404, headers: cors });
  const object = await env.FILES.get(key);
  if (!object) return new Response('Not found', { status: 404, headers: cors });
  return new Response(object.body, {
    headers: {
      ...cors,
      'Content-Type': (object.httpMetadata && object.httpMetadata.contentType) || 'application/octet-stream',
      'Content-Length': String(object.size),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Content-Disposition': 'inline',
      ETag: object.httpEtag
    }
  });
}

/* -------------------------------------------------------------------- write */

async function createPost(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');

  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }

  const parentId = clean(input && input.parentId) || null;
  const isReply = !!parentId;
  const cap = isReply ? MAX_REPLY : MAX_POST;

  const body = clean(input && input.body);
  if (!body) return fail(cors, 400, 'body', 'Say something first');
  if (body.length > cap) return fail(cors, 400, 'too_long', `Keep it under ${cap} characters`);

  const link = clean(input.link);
  if (link && !linkOk(link)) return fail(cors, 400, 'link', 'Links must be a plain https address');
  const found = linksIn(body);
  if (found.length > (isReply ? 1 : 2)) return fail(cors, 400, 'link', 'Too many links');
  for (const candidate of found) {
    if (!linkOk(candidate)) return fail(cors, 400, 'link', 'Links must be a plain https address');
  }

  let parent = null;
  if (isReply) {
    if (!/^[a-z0-9]{6,64}$/.test(parentId)) return fail(cors, 400, 'not_found', 'Unknown post');
    parent = await env.DB.prepare('SELECT id, parent_id, hidden FROM posts WHERE id = ?').bind(parentId).first();
    if (!parent || Number(parent.hidden)) return fail(cors, 404, 'not_found', 'Unknown post');
    /* One level of replies keeps the feed readable and the counts honest. */
    if (parent.parent_id) return fail(cors, 400, 'not_found', 'Replies cannot be nested');
  }

  let mediaType = null, mediaUrl = null, mediaKey = null;
  if (!isReply && input.media && input.media.key) {
    if (!/^[a-f0-9]{16,64}\.(webp|mp4|webm)$/.test(String(input.media.key))) {
      return fail(cors, 400, 'media', 'Unknown upload');
    }
    mediaKey = String(input.media.key);
    mediaType = mediaKey.endsWith('.webp') ? 'image' : 'video';
    mediaUrl = new URL(request.url).origin + '/media/' + mediaKey;
  }

  const tags = Array.isArray(input.tags)
    ? input.tags.filter((t) => TAGS.includes(t)).slice(0, 3)
    : [];
  const handle = safeHandle(input.handle);

  const ip = await ipSubject(env, request);
  if (!(await allowed(env, who.hash, isReply ? 'reply' : 'post', 3600 * 1000, isReply ? 12 : 5))) {
    return fail(cors, 429, 'rate', isReply
      ? 'Twelve replies an hour. Take a break and come back.'
      : 'Five posts an hour. Take a break and come back.');
  }
  if (!(await allowed(env, ip, isReply ? 'reply' : 'post', 3600 * 1000, isReply ? 40 : 20))) {
    return fail(cors, 429, 'rate', 'Too many posts from this connection. Try later.');
  }
  if (await recentDuplicate(env, 'posts', who.hash, body)) {
    return fail(cors, 409, 'duplicate', 'You already posted that');
  }

  const row = {
    id: crypto.randomUUID().replace(/-/g, ''),
    session_hash: who.hash,
    handle,
    body,
    link: link || null,
    tags: JSON.stringify(tags),
    media_type: mediaType,
    media_url: mediaUrl,
    media_key: mediaKey,
    parent_id: isReply ? parentId : null,
    created_at: Date.now()
  };
  await env.DB.prepare(
    `INSERT INTO posts (id, session_hash, handle, body, link, tags, media_type, media_url, media_key, parent_id, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(row.id, row.session_hash, row.handle, row.body, row.link, row.tags, row.media_type, row.media_url, row.media_key, row.parent_id, row.created_at).run();

  if (isReply) {
    await env.DB.prepare('UPDATE posts SET reply_count = reply_count + 1 WHERE id = ?').bind(parentId).run();
  }

  row.views = 0;
  row.reply_count = 0;
  return json({ post: postOut(row, who.hash) }, 201, cors);
}

async function listPosts(env, url, cors, request) {
  const who = await identity(request);
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 30));
  const { results } = await env.DB.prepare(
    `SELECT * FROM posts WHERE hidden = 0 AND reports < ? AND parent_id IS NULL
     ORDER BY created_at DESC LIMIT ?`
  ).bind(HIDE_AT, limit).all();
  const rows = results || [];
  const posts = await attachReactions(
    rows.map((row) => postOut(row, who && who.hash)),
    await reactionMaps(env, rows.map((row) => row.id), who && who.hash)
  );
  return json({ posts, serverTime: Date.now() }, 200, cors);
}

async function listReplies(env, url, cors, request) {
  const who = await identity(request);
  const parentId = String(url.searchParams.get('post') || '');
  if (!/^[a-z0-9]{6,64}$/.test(parentId)) return fail(cors, 400, 'not_found', 'Unknown post');
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 30));
  const { results } = await env.DB.prepare(
    `SELECT * FROM posts WHERE parent_id = ? AND hidden = 0 AND reports < ?
     ORDER BY created_at ASC LIMIT ?`
  ).bind(parentId, HIDE_AT, limit).all();
  const rows = results || [];
  const replies = await attachReactions(
    rows.map((row) => postOut(row, who && who.hash)),
    await reactionMaps(env, rows.map((row) => row.id), who && who.hash)
  );
  return json({ replies }, 200, cors);
}

/* One view per session per post: reloading the page must not inflate the count,
   and nobody can pump it with a loop. */
async function viewPost(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');
  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }
  const id = String(input.postId || '');
  if (!/^[a-z0-9]{6,64}$/.test(id)) return fail(cors, 400, 'not_found', 'Unknown post');

  const row = await env.DB.prepare('SELECT id, views FROM posts WHERE id = ? AND hidden = 0').bind(id).first();
  if (!row) return fail(cors, 404, 'not_found', 'Unknown post');
  if (!(await allowed(env, who.hash, 'view', 3600 * 1000, 300))) {
    return json({ ok: false, views: Number(row.views || 0), counted: false }, 200, cors);
  }

  const seen = await env.DB.prepare(
    'INSERT OR IGNORE INTO post_views (post_id, session_hash, at) VALUES (?, ?, ?)'
  ).bind(id, who.hash, Date.now()).run();
  const counted = !!(seen && seen.meta && seen.meta.changes);
  if (counted) {
    await env.DB.prepare('UPDATE posts SET views = views + 1 WHERE id = ?').bind(id).run();
  }
  const fresh = await env.DB.prepare('SELECT views FROM posts WHERE id = ?').bind(id).first();
  return json({ ok: true, views: Number(fresh && fresh.views) || 0, counted }, 200, cors);
}

async function listMessages(env, url, cors, request) {
  const who = await identity(request);
  const channel = url.searchParams.get('channel') || 'general';
  if (!CHANNELS.includes(channel)) return fail(cors, 400, 'channel', 'Unknown channel');
  const after = Number(url.searchParams.get('after')) || 0;
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get('limit')) || 60));
  const { results } = after
    ? await env.DB.prepare(
        `SELECT * FROM messages WHERE channel = ? AND hidden = 0 AND reports < ? AND created_at > ?
         ORDER BY created_at ASC LIMIT ?`
      ).bind(channel, HIDE_AT, after, limit).all()
    : await env.DB.prepare(
        `SELECT * FROM messages WHERE channel = ? AND hidden = 0 AND reports < ?
         ORDER BY created_at DESC LIMIT ?`
      ).bind(channel, HIDE_AT, limit).all();
  const rows = (results || []).slice();
  if (!after) rows.reverse();
  return json({
    messages: rows.map((row) => messageOut(row, who && who.hash)),
    serverTime: Date.now()
  }, 200, cors);
}

async function createMessage(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');

  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }

  const channel = String((input && input.channel) || 'general');
  if (!CHANNELS.includes(channel)) return fail(cors, 400, 'channel', 'Unknown channel');

  let mediaType = null, mediaUrl = null, mediaKey = null;
  if (input.media && input.media.key) {
    if (!/^[a-f0-9]{16,64}\.(webp|mp4|webm)$/.test(String(input.media.key))) {
      return fail(cors, 400, 'media', 'Unknown upload');
    }
    mediaKey = String(input.media.key);
    mediaType = mediaKey.endsWith('.webp') ? 'image' : 'video';
    mediaUrl = new URL(request.url).origin + '/media/' + mediaKey;
  }

  const body = clean(input.body);
  if (!body && !mediaKey) return fail(cors, 400, 'body', 'Say something first');
  if (body.length > MAX_CHAT) return fail(cors, 400, 'too_long', `Messages are limited to ${MAX_CHAT} characters`);

  const found = linksIn(body);
  if (found.length > 1) return fail(cors, 400, 'link', 'One link per message');
  for (const candidate of found) {
    if (!linkOk(candidate)) return fail(cors, 400, 'link', 'Links must be a plain https address');
  }
  const link = clean(input.link) || (found.length === 1 ? found[0] : '');
  if (link && !linkOk(link)) return fail(cors, 400, 'link', 'Links must be a plain https address');

  const ip = await ipSubject(env, request);
  if (!(await allowed(env, who.hash, 'chat', 3000, 1))) {
    return fail(cors, 429, 'rate', 'One message every three seconds');
  }
  if (!(await allowed(env, who.hash, 'chat_min', 60 * 1000, 20))) {
    return fail(cors, 429, 'rate', 'Twenty messages a minute. Slow down a little.');
  }
  if (!(await allowed(env, ip, 'chat_min', 60 * 1000, 60))) {
    return fail(cors, 429, 'rate', 'Too many messages from this connection');
  }

  const row = {
    id: crypto.randomUUID().replace(/-/g, ''),
    session_hash: who.hash,
    handle: safeHandle(input.handle),
    channel,
    body,
    link: link || null,
    media_type: mediaType,
    media_url: mediaUrl,
    media_key: mediaKey,
    created_at: Date.now()
  };
  await env.DB.prepare(
    `INSERT INTO messages (id, session_hash, handle, channel, body, link, media_type, media_url, media_key, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(row.id, row.session_hash, row.handle, row.channel, row.body, row.link, row.media_type, row.media_url, row.media_key, row.created_at).run();

  return json({ message: messageOut(row, who.hash) }, 201, cors);
}

/* One tap adds a reaction; a second tap takes it back. The row is keyed by
   (post, session, kind), so a double tap cannot stack and a refresh cannot
   inflate anything. */
async function reactToPost(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');

  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }
  const id = String((input && input.postId) || '');
  const kind = String((input && input.kind) || '');
  if (!/^[a-z0-9]{6,64}$/.test(id)) return fail(cors, 400, 'not_found', 'Unknown post');
  if (REACTIONS.indexOf(kind) < 0) return fail(cors, 400, 'kind', 'Unknown reaction');

  const post = await env.DB.prepare('SELECT id FROM posts WHERE id = ? AND hidden = 0').bind(id).first();
  if (!post) return fail(cors, 404, 'not_found', 'Unknown post');

  const ip = await ipSubject(env, request);
  if (!(await allowed(env, who.hash, 'react', 3600 * 1000, 240))) {
    return fail(cors, 429, 'rate', 'That is a lot of reactions. Take a break and come back.');
  }
  if (!(await allowed(env, ip, 'react', 3600 * 1000, 900))) {
    return fail(cors, 429, 'rate', 'Too many reactions from this connection.');
  }

  const insert = await env.DB.prepare(
    'INSERT OR IGNORE INTO reactions (post_id, session_hash, kind, created_at) VALUES (?, ?, ?, ?)'
  ).bind(id, who.hash, kind, Date.now()).run();
  let added = !!(insert && insert.meta && insert.meta.changes);
  if (!added) {
    await env.DB.prepare(
      'DELETE FROM reactions WHERE post_id = ? AND session_hash = ? AND kind = ?'
    ).bind(id, who.hash, kind).run();
  }

  const maps = await reactionMaps(env, [id], who.hash);
  const slot = maps[id] || { counts: {}, mine: [] };
  const counts = {};
  REACTIONS.forEach(function (name) { counts[name] = slot.counts[name] || 0; });
  return json({ added, counts, reacted: slot.mine }, 200, cors);
}

async function reportContent(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');
  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }

  const type = input.targetType === 'message' ? 'message' : 'post';
  const id = String(input.targetId || '');
  if (!/^[a-z0-9]{6,64}$/.test(id)) return fail(cors, 400, 'not_found', 'Unknown item');

  const table = type === 'message' ? 'messages' : 'posts';
  const row = await env.DB.prepare(`SELECT id, session_hash FROM ${table} WHERE id = ?`).bind(id).first();
  if (!row) return fail(cors, 404, 'not_found', 'Unknown item');
  /* Reporting your own content hides it for you locally, but must not publish a
     moderation strike against you. */
  if (row.session_hash === who.hash) return json({ ok: true, hidden: false, own: true }, 200, cors);

  if (!(await allowed(env, who.hash, 'report', 3600 * 1000, 30))) {
    return fail(cors, 429, 'rate', 'Too many reports');
  }

  await env.DB.prepare(
    'INSERT OR IGNORE INTO reports (target_type, target_id, session_hash, reason, created_at) VALUES (?, ?, ?, ?, ?)'
  ).bind(type, id, who.hash, clean(input.reason).slice(0, 120) || 'user', Date.now()).run();

  const total = await env.DB.prepare(
    'SELECT COUNT(*) AS n FROM reports WHERE target_type = ? AND target_id = ?'
  ).bind(type, id).first();
  const count = Number(total && total.n) || 0;
  const hide = count >= HIDE_AT ? 1 : 0;
  await env.DB.prepare(`UPDATE ${table} SET reports = ?, hidden = ? WHERE id = ?`)
    .bind(count, hide, id).run();

  return json({ ok: true, hidden: !!hide, reports: count }, 200, cors);
}

/* Authors can take their own post, reply or message back at any time; the media
   in R2 goes with it. */
async function removeOwn(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');
  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }
  const type = input.targetType === 'message' ? 'message' : 'post';
  const table = type === 'message' ? 'messages' : 'posts';
  const id = String(input.targetId || '');
  if (!/^[a-z0-9]{6,64}$/.test(id)) return fail(cors, 400, 'not_found', 'Unknown item');

  const columns = type === 'post' ? 'session_hash, media_key, parent_id' : 'session_hash';
  const row = await env.DB.prepare(`SELECT ${columns} FROM ${table} WHERE id = ?`).bind(id).first();
  if (!row) return fail(cors, 404, 'not_found', 'Unknown item');
  if (row.session_hash !== who.hash) return fail(cors, 403, 'denied', 'That is not yours');
  await env.DB.prepare(`UPDATE ${table} SET hidden = 1 WHERE id = ?`).bind(id).run();
  if (type === 'post') {
    /* Reactions to the post and to its replies go with it; nothing counts a
       hidden card. */
    await env.DB.prepare(
      'DELETE FROM reactions WHERE post_id = ? OR post_id IN (SELECT id FROM posts WHERE parent_id = ?)'
    ).bind(id, id).run();
  }
  if (type === 'post' && row.parent_id) {
    await env.DB.prepare(
      'UPDATE posts SET reply_count = MAX(0, reply_count - 1) WHERE id = ?'
    ).bind(row.parent_id).run();
  }
  if (row.media_key) {
    try { await env.FILES.delete(row.media_key); } catch (e) {}
  }
  return json({ ok: true }, 200, cors);
}

/* --------------------------------------------------------------------- boot */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const cors = corsFor(request.headers.get('Origin') || '');

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors });
    }

    try {
      if (url.pathname.startsWith('/media/')) return await serveMedia(env, url, cors);
      if (!url.pathname.startsWith('/api/')) {
        return fail(cors, 404, 'not_found', 'Digital Infohub community API');
      }

      if (!env.DB) return fail(cors, 503, 'db', 'Database binding missing');
      await ensureSchema(env);

      const route = url.pathname.slice('/api/'.length).replace(/\/$/, '');
      const method = request.method;

      if (route === 'health') {
        const count = await env.DB.prepare(
          'SELECT COUNT(*) AS n FROM posts WHERE hidden = 0 AND parent_id IS NULL'
        ).first();
        return json({ ok: true, posts: Number(count && count.n) || 0, serverTime: Date.now() }, 200, cors);
      }

      if (route === 'posts') {
        if (method === 'GET') return await listPosts(env, url, cors, request);
        if (method === 'POST') return await createPost(request, env, cors);
        return fail(cors, 405, 'method', 'GET or POST');
      }

      if (route === 'replies') {
        if (method === 'GET') return await listReplies(env, url, cors, request);
        return fail(cors, 405, 'method', 'GET');
      }

      if (route === 'chat') {
        if (method === 'GET') return await listMessages(env, url, cors, request);
        if (method === 'POST') return await createMessage(request, env, cors);
        return fail(cors, 405, 'method', 'GET or POST');
      }

      if (route === 'view') {
        if (method === 'POST') return await viewPost(request, env, cors);
        return fail(cors, 405, 'method', 'POST');
      }

      if (route === 'react') {
        if (method === 'POST') return await reactToPost(request, env, cors);
        return fail(cors, 405, 'method', 'POST');
      }

      if (route === 'media' && method === 'POST') return await putMedia(request, env, cors);
      if (route === 'report' && method === 'POST') return await reportContent(request, env, cors);
      if (route === 'remove' && method === 'POST') return await removeOwn(request, env, cors);

      return fail(cors, 404, 'not_found', 'Unknown endpoint');
    } catch (error) {
      const message = String((error && error.message) || error);
      return fail(cors, 500, 'server', message.slice(0, 160));
    }
  }
};
