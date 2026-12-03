/* Digital Infohub — community API (Cloudflare Worker, deployable with Sites).

   One job: make the homepage community real. Posts and Hub Lounge messages are
   shared by every visitor, with no accounts and no tracking.

   Storage
     D1  (env.DB)     posts, messages, reports, rate-limit hits
     R2  (env.FILES)  images (WebP) and video (MP4/WebM)

   Identity
     The browser keeps a random token in localStorage and sends it as
     X-DIH-Session. The server stores only SHA-256(token), so the database never
     holds anything that could be replayed as somebody's identity. A handle is
     display-only and untrusted.

   Safety rails (enforced here, not just in the page)
     - every https link in a post or message must be on the trusted-domain list;
       shorteners are rejected outright
     - text length caps, tag allowlist, channel allowlist
     - 5 posts/hour, 1 chat message/3 s and 20/minute per session, plus looser
       per-IP ceilings; media 10/hour. Duplicate bodies within 10 minutes are
       refused
     - three distinct reports hide an item; authors cannot hide their own
       content by reporting it, but may delete it outright */

const MAX_POST = 500;
const MAX_CHAT = 400;
const MAX_MEDIA_BYTES = 18 * 1024 * 1024;
const MAX_HANDLE = 24;
const MAX_LINK = 400;
const HIDE_AT = 3;

const CHANNELS = ['general', 'creative-showcase', 'tech-and-tools', 'japan-and-travel'];
const TAGS = ['CreativeStudio', 'JapanDesk', 'GameDev', 'TechTips', 'Showcase'];

const ALLOWED = new Set([
  'youtube.com', 'youtu.be', 'x.com', 'twitter.com', 'instagram.com', 'threads.net',
  'bsky.app', 'tiktok.com', 'reddit.com', 'linkedin.com', 'twitch.tv', 'github.com',
  'gitlab.com', 'itch.io', 'gd.games', 'codepen.io', 'figma.com', 'behance.net',
  'dribbble.com', 'etsy.com', 'shopify.com', 'gumroad.com', 'ko-fi.com', 'patreon.com',
  'digitalinfohub.net'
]);
const SHORTENERS = new Set([
  'bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'ow.ly', 'is.gd', 'buff.ly',
  'rebrand.ly', 'cutt.ly', 'shorturl.at'
]);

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

function rootHost(value) {
  try {
    const u = new URL(value);
    if (u.protocol !== 'https:') return '';
    if (u.username || u.password) return '';
    const host = u.hostname.toLowerCase();
    if (!/^[a-z0-9.-]+$/.test(host)) return '';
    if (/^\d+(\.\d+){3}$/.test(host)) return '';
    const parts = host.split('.');
    if (parts.length < 2) return '';
    return parts.slice(-2).join('.');
  } catch (e) {
    return '';
  }
}

function linkOk(link) {
  if (!link || link.length > MAX_LINK) return false;
  const host = rootHost(link);
  if (!host) return false;
  if (SHORTENERS.has(host)) return false;
  return ALLOWED.has(host);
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

function ipHash(request) {
  const ip = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
  return sha256('ip:' + ip.split(',')[0].trim());
}

async function allowed(env, subject, action, windowMs, max) {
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
async function ensureSchema(env) {
  if (schemaReady) return;
  const known = await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'posts'"
  ).first();
  if (!known) {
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
        created_at INTEGER NOT NULL,
        hidden INTEGER NOT NULL DEFAULT 0,
        reports INTEGER NOT NULL DEFAULT 0
      )`),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS posts_feed ON posts (hidden, created_at)'),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_hash TEXT NOT NULL,
        handle TEXT NOT NULL,
        channel TEXT NOT NULL,
        body TEXT NOT NULL,
        link TEXT,
        created_at INTEGER NOT NULL,
        hidden INTEGER NOT NULL DEFAULT 0,
        reports INTEGER NOT NULL DEFAULT 0
      )`),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS messages_room ON messages (channel, hidden, created_at)'),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS reports (
        target_type TEXT NOT NULL,
        target_id TEXT NOT NULL,
        session_hash TEXT NOT NULL,
        reason TEXT,
        created_at INTEGER NOT NULL,
        PRIMARY KEY (target_type, target_id, session_hash)
      )`),
      env.DB.prepare('CREATE TABLE IF NOT EXISTS hits (subject TEXT NOT NULL, action TEXT NOT NULL, at INTEGER NOT NULL)'),
      env.DB.prepare('CREATE INDEX IF NOT EXISTS hits_lookup ON hits (subject, action, at)')
    ]);
  }
  schemaReady = true;
}

/* ------------------------------------------------------------------ shaping */

function postOut(row) {
  return {
    id: row.id,
    handle: row.handle,
    body: row.body,
    link: row.link || null,
    tags: (() => { try { return JSON.parse(row.tags || '[]'); } catch (e) { return []; } })(),
    mediaType: row.media_type || null,
    mediaUrl: row.media_url || null,
    createdAt: new Date(Number(row.created_at)).toISOString(),
    reports: Number(row.reports || 0)
  };
}

function messageOut(row) {
  return {
    id: row.id,
    handle: row.handle,
    channel: row.channel,
    body: row.body,
    link: row.link || null,
    createdAt: new Date(Number(row.created_at)).toISOString()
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

  const body = clean(input && input.body);
  if (!body) return fail(cors, 400, 'body', 'Say something first');
  if (body.length > MAX_POST) return fail(cors, 400, 'too_long', `Posts are limited to ${MAX_POST} characters`);

  const link = clean(input.link);
  if (link && !linkOk(link)) return fail(cors, 400, 'link', 'That link is not on the trusted list');
  const found = linksIn(body);
  if (found.length > 2) return fail(cors, 400, 'link', 'At most two links per post');
  for (const candidate of found) {
    if (!linkOk(candidate)) return fail(cors, 400, 'link', 'Links must be https and on the trusted list');
  }

  let mediaType = null, mediaUrl = null, mediaKey = null;
  if (input.media && input.media.key) {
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

  const ip = await ipHash(request);
  if (!(await allowed(env, who.hash, 'post', 3600 * 1000, 5))) {
    return fail(cors, 429, 'rate', 'Five posts an hour. Take a break and come back.');
  }
  if (!(await allowed(env, 'ip:' + ip, 'post', 3600 * 1000, 20))) {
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
    created_at: Date.now()
  };
  await env.DB.prepare(
    `INSERT INTO posts (id, session_hash, handle, body, link, tags, media_type, media_url, media_key, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(row.id, row.session_hash, row.handle, row.body, row.link, row.tags, row.media_type, row.media_url, row.media_key, row.created_at).run();

  return json({ post: postOut(row) }, 201, cors);
}

async function listPosts(env, url, cors) {
  const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit')) || 30));
  const { results } = await env.DB.prepare(
    `SELECT * FROM posts WHERE hidden = 0 AND reports < ? ORDER BY created_at DESC LIMIT ?`
  ).bind(HIDE_AT, limit).all();
  return json({ posts: (results || []).map(postOut), serverTime: Date.now() }, 200, cors);
}

async function listMessages(env, url, cors) {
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
  return json({ messages: rows.map(messageOut), serverTime: Date.now() }, 200, cors);
}

async function createMessage(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');

  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }

  const channel = String((input && input.channel) || 'general');
  if (!CHANNELS.includes(channel)) return fail(cors, 400, 'channel', 'Unknown channel');

  const body = clean(input.body);
  if (!body) return fail(cors, 400, 'body', 'Say something first');
  if (body.length > MAX_CHAT) return fail(cors, 400, 'too_long', `Messages are limited to ${MAX_CHAT} characters`);

  const found = linksIn(body);
  if (found.length > 1) return fail(cors, 400, 'link', 'One link per message');
  for (const candidate of found) {
    if (!linkOk(candidate)) return fail(cors, 400, 'link', 'Links must be https and on the trusted list');
  }
  const link = clean(input.link) || (found.length === 1 ? found[0] : '');
  if (link && !linkOk(link)) return fail(cors, 400, 'link', 'That link is not on the trusted list');

  const ip = await ipHash(request);
  if (!(await allowed(env, who.hash, 'chat', 3000, 1))) {
    return fail(cors, 429, 'rate', 'One message every three seconds');
  }
  if (!(await allowed(env, who.hash, 'chat_min', 60 * 1000, 20))) {
    return fail(cors, 429, 'rate', 'Twenty messages a minute. Slow down a little.');
  }
  if (!(await allowed(env, 'ip:' + ip, 'chat_min', 60 * 1000, 60))) {
    return fail(cors, 429, 'rate', 'Too many messages from this connection');
  }

  const row = {
    id: crypto.randomUUID().replace(/-/g, ''),
    session_hash: who.hash,
    handle: safeHandle(input.handle),
    channel,
    body,
    link: link || null,
    created_at: Date.now()
  };
  await env.DB.prepare(
    `INSERT INTO messages (id, session_hash, handle, channel, body, link, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(row.id, row.session_hash, row.handle, row.channel, row.body, row.link, row.created_at).run();

  return json({ message: messageOut(row) }, 201, cors);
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

async function removeOwn(request, env, cors) {
  const who = await identity(request);
  if (!who) return fail(cors, 401, 'auth', 'Missing session token');
  let input;
  try { input = await request.json(); } catch (e) { return fail(cors, 400, 'body', 'Malformed request'); }
  const type = input.targetType === 'message' ? 'message' : 'post';
  const table = type === 'message' ? 'messages' : 'posts';
  const id = String(input.targetId || '');
  if (!/^[a-z0-9]{6,64}$/.test(id)) return fail(cors, 400, 'not_found', 'Unknown item');

  const row = await env.DB.prepare(`SELECT session_hash, media_key FROM ${table} WHERE id = ?`).bind(id).first();
  if (!row) return fail(cors, 404, 'not_found', 'Unknown item');
  if (row.session_hash !== who.hash) return fail(cors, 403, 'denied', 'That is not yours');
  await env.DB.prepare(`UPDATE ${table} SET hidden = 1 WHERE id = ?`).bind(id).run();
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
        const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM posts WHERE hidden = 0').first();
        return json({ ok: true, posts: Number(count && count.n) || 0, serverTime: Date.now() }, 200, cors);
      }

      if (route === 'posts') {
        if (method === 'GET') return await listPosts(env, url, cors);
        if (method === 'POST') return await createPost(request, env, cors);
        return fail(cors, 405, 'method', 'GET or POST');
      }

      if (route === 'chat') {
        if (method === 'GET') return await listMessages(env, url, cors);
        if (method === 'POST') return await createMessage(request, env, cors);
        return fail(cors, 405, 'method', 'GET or POST');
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
