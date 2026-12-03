# Community: shared posts and Hub Lounge chat

The homepage community is real: every visitor sees the same posts and the same
four lounges, with no account and no tracking. This folder holds the client-side
moderation data; the server lives in [`community-api/`](../community-api).

## How it runs

| Piece | Where |
| --- | --- |
| Client | `assets/community.js`, configured by `assets/community-config.js` |
| API | `community-api/worker.js` on Freebuff Sites |
| Database | Cloudflare D1 (`env.DB`): posts, messages, reports, rate-limit hits |
| Media | Cloudflare R2 (`env.FILES`): WebP images, MP4/WebM video |
| Allowlist | `community/trusted-domains.json`, mirrored server-side |

`assets/community-config.js` points at the deployed API:

```js
window.DIH_COMMUNITY_CONFIG = {
  mode: 'remote',
  apiBase: 'https://digitalinfohub-community-6knlj1.freebuff.site'
};
```

Set `mode: 'local'` to keep everything on the device instead. Posts written while
the API is unreachable are queued in the browser and published when it returns.

## Identity

No sign-up. The browser generates a random token, keeps it in `localStorage`
(`dih_community_token`) and sends it as `X-DIH-Session`. The server stores only
`SHA-256(token)`, so the database cannot be replayed as anyone's identity. A
handle is display-only: it comes from the optional handle in Settings or defaults
to `Guest_xxxx`.

## Endpoints

All responses are JSON with CORS for `digitalinfohub.net` and preview origins.
`GET` requests need no token; writes do.

| Route | Purpose |
| --- | --- |
| `GET /api/health` | liveness plus visible post count |
| `GET /api/posts?limit=30` | newest visible posts |
| `POST /api/posts` | `{body, link, tags, handle, media:{key}}` |
| `GET /api/chat?channel=general[&after=<ms>]` | last 60, or everything newer |
| `POST /api/chat` | `{channel, body, link, handle}` |
| `POST /api/media` | raw WebP/MP4/WebM body, returns `{url, key}` |
| `GET /media/<key>` | the stored file, immutable cache headers |
| `POST /api/report` | `{targetType, targetId}`; 3 distinct reports hide an item |
| `POST /api/remove` | authors hide and delete their own item plus its media |

Chat is near-live: the lounge polls every 5 seconds while it is open and the tab
is visible, and the feed refreshes once a minute.

## Rules enforced by the server

- text: 500 characters per post, 400 per chat message
- links: `https` only, root hostname must be on the allowlist, shorteners refused
- media: WebP/MP4/WebM, 18 MB, 30 s video (duration checked in the browser)
- rate limits: 5 posts/hour, 1 chat message/3 s and 20/minute, 10 uploads/hour
  per session, with looser per-IP ceilings on top
- duplicates: identical post text from the same session within 10 minutes is
  refused
- reports: three different sessions hide an item; reporting your own content
  never counts as a strike

## Deploying or moving the API

```bash
# local: real D1 + R2 bindings, no Cloudflare account needed
npx wrangler dev -c community-api/wrangler.jsonc --port 8788

# hosted: Freebuff Sites, manifest in community-api/manifest.json
#   site: digitalinfohub-community
#   preview     https://digitalinfohub-community-6knlj1-preview.freebuff.site
#   production  https://digitalinfohub-community-6knlj1.freebuff.site
```

The Worker creates its own tables on first request (`ensureSchema`), so a fresh
D1 database needs no migration step. If the API ever moves, change `apiBase` in
`assets/community-config.js` and bump its `?v=` in `index.html` and `sw.js`.

Local development against the Worker: set `apiBase` to
`http://127.0.0.1:8788` — localhost origins are allowed by CORS.

## schema.sql

`community/schema.sql` is the older Supabase draft and is **not** used by the
shipped Worker. The live schema is created from `community-api/schema.sql` /
`ensureSchema()` in `community-api/worker.js`.
