# Community: shared posts, replies and Hub Lounge chat

The homepage community is real: every visitor sees the same posts, replies and
the same four lounges, with no account and no tracking. The client lives in
`assets/community.js`; the server lives in [`community-api/`](../community-api).

## How it runs

| Piece | Where |
| --- | --- |
| Client | `assets/community.js`, configured by `assets/community-config.js` |
| API | `community-api/worker.js` on Freebuff Sites |
| Database | Cloudflare D1 (`env.DB`): posts + replies, messages, reports, views, IP salts, rate-limit hits |
| Media | Cloudflare R2 (`env.FILES`): WebP images, MP4/WebM video |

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

The token is also how the server knows what is yours: `GET` responses mark your
own posts, replies and messages with `mine: true`, which is what draws the delete
button.

## Privacy of the per-connection limits

The looser per-IP ceilings need to remember a connection for a few minutes, so
the Worker hashes the address with a random 32-byte salt that is generated once a
day, stored in `ip_salts` and deleted the next day. The digests therefore cannot
be linked from one day to the next and cannot be reversed by brute-forcing the
IPv4 space. Requests without an address header skip the per-IP ceiling entirely
rather than sharing one bucket with every other anonymous visitor.

## Endpoints

All responses are JSON with CORS for `digitalinfohub.net` and preview origins.
`GET` requests work without a token (you just never see `mine` flags); writes do.

| Route | Purpose |
| --- | --- |
| `GET /api/health` | liveness plus visible post count |
| `GET /api/posts?limit=30` | newest visible top-level posts |
| `POST /api/posts` | `{body, link, tags, handle, media:{key}}` |
| `POST /api/posts` with `parentId` | post a reply (one level, 400 characters) |
| `GET /api/replies?post=<id>` | the visible replies to one post, oldest first |
| `POST /api/view` | `{postId}`; counts once per session, returns `{views}` |
| `GET /api/chat?channel=general[&after=<ms>]` | last 60, or everything newer |
| `POST /api/chat` | `{channel, body, link, handle}` |
| `POST /api/media` | raw WebP/MP4/WebM body, returns `{url, key}` |
| `GET /media/<key>` | the stored file, immutable cache headers |
| `POST /api/report` | `{targetType, targetId}`; 3 distinct reports hide an item |
| `POST /api/remove` | `{targetType, targetId}`; authors delete their own item and its media |

Chat is near-live: the lounge polls every 5 seconds while it is open, and a
closed lounge checks every 15 seconds so new messages raise a popup and a badge
on the lounge button. The feed refreshes once a minute.

## Rules enforced by the server

- text: 500 characters per post, 400 per reply and per chat message
- links: plain `https` only — no other scheme, no credentials before the `@`,
  no IP-literal hosts. Anything else is left to the report button
- media: WebP/MP4/WebM, 18 MB, 30 s video (duration checked in the browser)
- replies: one level deep, 12 an hour per session
- views: one per session per post, at most 300 counted an hour
- rate limits: 5 posts/hour, 1 chat message/3 s and 20/minute, 10 uploads/hour
  per session, with looser per-connection ceilings on top
- duplicates: identical post text from the same session within 10 minutes is
  refused
- reports: three different sessions hide an item; reporting your own content
  never counts as a strike
- deletion: only the session that wrote an item can delete it

## Deploying or moving the API

```bash
# local: real D1 + R2 bindings, no Cloudflare account needed
npx wrangler dev -c community-api/wrangler.jsonc --port 8788

# hosted: Freebuff Sites, manifest in community-api/manifest.json
#   site: digitalinfohub-community
#   preview     https://digitalinfohub-community-6knlj1-preview.freebuff.site
#   production  https://digitalinfohub-community-6knlj1.freebuff.site
```

The Worker creates and migrates its own tables on first request
(`ensureSchema`), so a fresh D1 database and a database from the first release
both need no manual migration step. If the API ever moves, change `apiBase` in
`assets/community-config.js` and bump its `?v=` in `index.html` and `sw.js`.

Local development against the Worker: set `apiBase` to
`http://127.0.0.1:8788` — localhost origins are allowed by CORS.
