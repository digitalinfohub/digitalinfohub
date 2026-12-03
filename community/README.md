# Digital Infohub — community backend

Anonymous-first posts and live chat for a static site. The browser talks to
**Supabase PostgREST and Storage with the public anon key**; every rule that
matters is enforced in PostgreSQL (RLS, triggers, a security-definer rate
limiter), so there is no server of ours to keep patched or awake.

| Piece | What it is |
|---|---|
| `schema.sql` | Tables, indices, RLS policies, rate limiting, link allowlist trigger, storage bucket + policies. Run once. |
| `trusted-domains.json` | Same allowlist in machine-readable form, for the client's early validation and for docs. |
| Storage bucket | `community`, public read, anonymous upload into `anon/…`. |

## 1. Setup (15 minutes, free)

1. Create a project at <https://supabase.com> (free tier). Note the project URL
   (`https://<ref>.supabase.co`) and the **anon public** key from
   *Project Settings → API*. Never use the `service_role` key in a browser.
2. Open **SQL Editor**, paste all of `community/schema.sql`, run it. It is
   idempotent: tables use `if not exists`, policies are dropped and recreated,
   and the domain seeds are `on conflict do nothing`.
3. Confirm **Storage → buckets** now shows `community` with `public = true`,
   and that `allowed_domains` has 25 rows and `blocked_domains` 10.
4. Create `assets/community-config.js` in the site (the site's lead agent owns
   that file):

   ```js
   window.DIH_COMMUNITY_CONFIG = {
     mode: 'supabase',                    // 'local' keeps everything on-device
     url: 'https://YOUR-REF.supabase.co', // project URL, no trailing slash
     anonKey: 'eyJhbGciOi…'               // the *public anon* key only
   };
   ```

5. Deploy the static site as usual. No build step, no server, no CORS setup —
   PostgREST and Storage answer `https` from any origin by default.
6. Optional but recommended: **Database → Extensions → pg_cron**, then schedule
   the cleanup in §7 so rate events and old media do not accumulate.

## 2. What the anon key can and cannot do

Can: `select` visible posts and messages (no `session_id`, no `client_hash`),
`insert` posts and messages (only through the rate-limited policies), insert
reports and blocks, call `hide_own_post` / `hide_own_message`, upload media to
`community/anon/…` within the MIME and size caps, read the two domain lists.

Cannot: read hidden content, read anyone's `session_id`, update or delete rows
directly, read `rate_events`, write the allowlists, touch any other table or
bucket, or escalate to `service_role`. All of that is denied by `revoke all` +
RLS, not by client code.

## 3. Moderation workflow

- **Report** — `insert into reports (target_type, target_id, reason, session_id)`.
  One report per session per target is enforced by a unique index, so a single
  visitor cannot bury a post. A trigger increments `reports` and sets
  `hidden = true` at three independent reports. Hidden content disappears from
  every client immediately because the `select` policies filter on
  `hidden = false`.
- **Unhide / delete** — do it in the Supabase table editor or SQL editor as the
  project owner. Nobody anonymous can.
- **Self-delete** — `select hide_own_post('<uuid>', '<session>')` returns
  `true` when the caller proved ownership with the session id; the post is
  soft-hidden, not destroyed, so you can still review it.
- **Block** — the client keeps the mute list in `localStorage`; rows in
  `blocks` are write-only for anon (no select policy), so they are moderation
  telemetry today and become portable mutes once optional accounts exist.
- **Panic switch** — `update posts set hidden = true;` (or the same on
  `messages`) stops all community content without touching the code.

## 4. Free-tier reality check

Supabase free includes ~500 MB Postgres, 1 GB storage, ~5 GB egress/month and a
limited number of concurrent Realtime connections; idle projects can be paused.
Text is tiny (500 chars ≈ 0.5 KB), so the constraints that matter are **media**:
5 MB per image / 18 MB per video adds up fast. The client compresses images to
WebP and caps video length before upload. If the bucket fills, the cheapest fix
is deleting old `anon/` objects — posts whose `media_url` 404s should still
render, so the client must tolerate broken media.

Deliberate simplification: **chat uses short polling** (one `select … after
timestamp` every few seconds) rather than Realtime websockets. It survives
free-tier connection limits, needs no client library, and is trivial to debug.
Switching to Supabase Realtime later is a client-only change.

## 5. Rate limiting, as implemented

`rate_limit_ok(session, kind)` runs inside the INSERT policies and holds a
per-session advisory lock for the duration of the transaction:

| Kind | Limit |
|---|---|
| message | 1 per 3 seconds |
| message | 20 per minute |
| post | 5 per hour |

Events live in `rate_events` and are pruned opportunistically (older than two
hours). Rejected inserts roll back, so they do not consume quota.

## 6. Threat model

| Risk | Mitigation here | Residual |
|---|---|---|
| Spam / floods | per-session limits in SQL, unique report index, auto-hide at 3 reports | A script that rotates session ids is not stopped; add Cloudflare Turnstile or a Supabase Edge Function with IP limits if it happens. |
| XSS via post text | Text is stored as plain UTF-8; the client renders with `textContent`, never `innerHTML`. Handles reject `<` and `>`. | Any *future* client that renders HTML must sanitise; the DB cannot know how you render. |
| Malicious links | Trigger extracts the root hostname, requires `https://`, rejects userinfo/IP literals and 10 known shorteners, and requires an exact match in `allowed_domains`. Enforced again client-side for friendly errors. | An allowed platform (e.g. a YouTube comment) can still lead somewhere unpleasant; that is a platform-trust decision, not a URL one. |
| Oversized / wrong uploads | Bucket MIME allowlist + per-type size policy (5 MB image / 18 MB video), client re-encodes before upload. | Storage policies cannot inspect real pixel dimensions or duration; a 15-second 18 MB video is fine, a 3-minute one with a spoofed MIME is not detectable in SQL. Enforce duration client-side. |
| EXIF / GPS leakage | Client draws the image to a canvas and exports WebP, which strips all metadata. | If a client uploads the original bytes directly, EXIF survives: the server cannot strip it without an image pipeline. |
| Identity spoofing | `session_id` is a random 128-bit value in `localStorage`; it is not a credential and grants nothing beyond its own posts. | Anyone can claim any handle, and the same person can open two browsers. Optional accounts are the fix, not RLS. |
| Report bombing | Unique `(target, session)` index; three independent reports hide content. | Coordinated sessions can still hide a post; unhide manually. |

## 7. Optional housekeeping

```sql
-- keep rate bookkeeping small
delete from rate_events where created_at < now() - interval '2 days';

-- prune storage older than 90 days (list via the dashboard first)
-- select * from storage.objects where bucket_id = 'community'
--   and created_at < now() - interval '90 days';
```

With pg_cron enabled, schedule the first statement hourly.

## 8. Client contract (what the site calls)

```text
POST {url}/rest/v1/posts?select=id,created_at,handle,channel,body,link,media_url,media_type,tags
  headers: apikey, Authorization: Bearer <anon>, Content-Type: application/json
  body: {session_id, handle, channel, body, link, media_url, media_type, tags}

POST {url}/rest/v1/messages?select=id,created_at,handle,channel,body,link
  body: {session_id, handle, channel, body, link}

GET  {url}/rest/v1/posts?hidden=eq.false&order=created_at.desc&limit=40
GET  {url}/rest/v1/messages?channel=eq.general&hidden=eq.false&order=created_at.desc&limit=50
POST {url}/storage/v1/object/community/anon/<uuid>.webp   (binary body, Content-Type)
POST {url}/rest/v1/reports    body: {target_type, target_id, reason, session_id}
POST {url}/rest/v1/blocks     body: {session_id, blocked_session_id}
POST {url}/rest/v1/rpc/hide_own_post  body: {p_id, p_session}
```

A `409`/`23505` on reports means "already reported" — treat it as success in the
UI. A `403`/`42501` or a `check_violation` message comes from the triggers and is
safe to show to the user verbatim.

## 9. Not expressible in pure RLS

- **Verified upload ownership.** An anonymous request has no identity, so the
  `anon/` prefix is client-asserted. Only optional accounts would let a policy
  prove "this session uploaded this file".
- **Real spam resistance.** Session ids are self-issued; rate limits stop
  accidents and casual abuse, not a determined script. A captcha or an
  Edge Function with IP-based limits is the next step.
- **Content classification.** Nothing here detects nudity, harassment or
  malware in an image/video. Human review via reports is the current process.
- **True message ordering under clock skew.** `created_at` is server-side, so
  ordering is consistent, but delivery is poll-based and can be a few seconds
  behind.
