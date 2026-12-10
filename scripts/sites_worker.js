/* Digital Infohub — Freebuff Sites Worker.
 * Serves the static site, a cached TechCrunch RSS endpoint at /api/news, and
 * same-origin market proxies at /api/quotes and /api/candles.
 * Set FINNHUB_KEY as a Worker secret to enable stock quotes. No Node APIs:
 * this runs in the Workers runtime.
 */

const FEED_URL = 'https://techcrunch.com/feed/';
const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const CACHE_KEY = 'https://digitalinfohub.internal/api/news';
const MAX_ITEMS = 12;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300, s-maxage=600' : 'no-store',
      'access-control-allow-origin': '*',
      'x-content-type-options': 'nosniff'
    }
  });
}

function decode(value) {
  return String(value || '')
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function quoteError(status, error) {
  return json({ ok: false, error, quotes: [] }, status);
}

function safeSymbols(url) {
  return String(url.searchParams.get('symbols') || '')
    .toUpperCase()
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[A-Z][A-Z0-9.-]{0,9}$/.test(s))
    .slice(0, 8);
}

async function quotes(url, env) {
  const key = env && env.FINNHUB_KEY;
  if (!key) return quoteError(503, 'quotes-not-configured');
  const symbols = safeSymbols(url);
  if (!symbols.length) return quoteError(400, 'symbols-required');

  const rows = await Promise.allSettled(symbols.map(async (symbol) => {
    const target = new URL(FINNHUB_BASE + '/quote');
    target.searchParams.set('symbol', symbol);
    target.searchParams.set('token', key);
    const response = await fetch(target.toString(), {
      headers: { accept: 'application/json', 'user-agent': 'DigitalInfohub/1.0' },
      cf: { cacheTtl: 60, cacheEverything: true }
    });
    if (!response.ok) throw new Error('provider-' + response.status);
    const data = await response.json();
    if (!data || data.c == null) throw new Error('no-quote');
    return {
      symbol,
      price: Number(data.c),
      change: Number(data.d || 0),
      changePercent: Number(data.dp || 0),
      high: Number(data.h || 0),
      low: Number(data.l || 0),
      open: Number(data.o || 0),
      previousClose: Number(data.pc || 0)
    };
  }));

  const ok = rows.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (!ok.length) return quoteError(502, 'quotes-unavailable');
  return json({ ok: true, updated: new Date().toISOString(), quotes: ok }, 200);
}

async function candles(url, env) {
  const key = env && env.FINNHUB_KEY;
  if (!key) return json({ ok: false, error: 'quotes-not-configured', candles: null }, 503);
  const symbol = String(url.searchParams.get('symbol') || '').toUpperCase();
  if (!/^[A-Z][A-Z0-9.-]{0,9}$/.test(symbol)) return json({ ok: false, error: 'symbol-invalid', candles: null }, 400);
  const resolution = String(url.searchParams.get('resolution') || '60');
  if (!/^(1|5|15|30|60|D)$/.test(resolution)) return json({ ok: false, error: 'resolution-invalid', candles: null }, 400);
  const now = Math.floor(Date.now() / 1000);
  const to = Math.min(Number(url.searchParams.get('to')) || now, now);
  const from = Math.max(Number(url.searchParams.get('from')) || to - 604800, to - 604800);
  if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to) return json({ ok: false, error: 'range-invalid', candles: null }, 400);

  const target = new URL(FINNHUB_BASE + '/stock/candle');
  target.searchParams.set('symbol', symbol);
  target.searchParams.set('resolution', resolution);
  target.searchParams.set('from', String(Math.floor(from)));
  target.searchParams.set('to', String(Math.floor(to)));
  target.searchParams.set('token', key);
  const response = await fetch(target.toString(), {
    headers: { accept: 'application/json', 'user-agent': 'DigitalInfohub/1.0' },
    cf: { cacheTtl: 300, cacheEverything: true }
  });
  if (!response.ok) return json({ ok: false, error: 'provider-' + response.status, candles: null }, 502);
  const data = await response.json();
  if (!data || data.s !== 'ok' || !Array.isArray(data.c)) return json({ ok: false, error: 'candles-unavailable', candles: null }, 502);
  return json({ ok: true, symbol, candles: data }, 200);
}

function strip(value) {
  return decode(String(value || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function tag(block, name) {
  const match = block.match(new RegExp('<' + name + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + name + '>', 'i'));
  return match ? decode(match[1]).trim() : '';
}

function classify(title, summary, sourceCategory) {
  const haystack = (title + ' ' + summary + ' ' + sourceCategory).toLowerCase();
  if (/\b(ai|artificial intelligence|model|openai|anthropic|llm|agent|robot)\b/.test(haystack)) return 'ai';
  if (/\b(security|cyber|hack|breach|malware|ransomware|vulnerab|privacy)\b/.test(haystack)) return 'security';
  if (/\b(chip|semiconductor|hardware|device|phone|laptop|apple|nvidia|amd|intel|gpu)\b/.test(haystack)) return 'hardware';
  if (/\b(market|stock|crypto|bitcoin|nasdaq|investor|shares)\b/.test(haystack)) return 'markets';
  return 'startups';
}

function parseFeed(xml) {
  const items = [];
  const blocks = String(xml || '').match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  for (const block of blocks) {
    const title = strip(tag(block, 'title'));
    if (!title) continue;
    const rawLink = tag(block, 'link').trim();
    const summary = strip(tag(block, 'description') || tag(block, 'content:encoded')).slice(0, 360);
    const rawDate = tag(block, 'pubDate');
    const sourceCategory = tag(block, 'category');
    let link = '';
    try {
      const parsed = new URL(rawLink);
      if (parsed.hostname === 'techcrunch.com' || parsed.hostname.endsWith('.techcrunch.com')) link = parsed.toString();
    } catch (e) { continue; }
    if (!link) continue;
    const date = rawDate ? new Date(rawDate) : new Date();
    items.push({
      title,
      link,
      summary,
      date: isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
      category: classify(title, summary, sourceCategory),
      source: 'TechCrunch'
    });
    if (items.length >= MAX_ITEMS) break;
  }
  return items;
}

async function news(ctx) {
  let cache = null;
  try {
    if (typeof caches !== 'undefined' && caches.default) cache = caches.default;
  } catch (e) { /* cache unavailable in local test */ }

  if (cache) {
    try {
      const hit = await cache.match(CACHE_KEY);
      if (hit) return hit;
    } catch (e) { /* ignore cache read failure */ }
  }

  try {
    const response = await fetch(FEED_URL, {
      headers: {
        'user-agent': 'DigitalInfohub/1.0 (+https://digitalinfohub.net)',
        accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
      },
      cf: { cacheTtl: 300, cacheEverything: true }
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const xml = await response.text();
    const items = parseFeed(xml);
    if (!items.length) throw new Error('empty feed');
    const result = json({ ok: true, source: 'TechCrunch', updated: new Date().toISOString(), items }, 200);
    if (cache && ctx && ctx.waitUntil) {
      ctx.waitUntil(cache.put(CACHE_KEY, result.clone()).catch(() => {}));
    }
    return result;
  } catch (error) {
    return json({
      ok: false,
      source: 'TechCrunch',
      updated: new Date().toISOString(),
      items: [],
      error: 'feed-unavailable'
    }, 502);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/news') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return json({ ok: false, error: 'method-not-allowed' }, 405);
      }
      return news(ctx);
    }

    if (url.pathname === '/api/quotes') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json({ ok: false, error: 'method-not-allowed' }, 405);
      return quotes(url, env);
    }

    if (url.pathname === '/api/candles') {
      if (request.method !== 'GET' && request.method !== 'HEAD') return json({ ok: false, error: 'method-not-allowed' }, 405);
      return candles(url, env);
    }

    let response = await env.ASSETS.fetch(request);

    // Pretty URLs: /blog -> /blog.html, /software/infohubgpt -> .html.
    if (response.status === 404 && request.method === 'GET' && url.pathname !== '/' &&
        !url.pathname.endsWith('/') && !/\.[^/]+$/.test(url.pathname)) {
      const alternative = new URL(request.url);
      alternative.pathname = url.pathname + '.html';
      const retry = await env.ASSETS.fetch(new Request(alternative.toString(), request));
      if (retry.status !== 404) response = retry;
    }

    return response;
  }
};
