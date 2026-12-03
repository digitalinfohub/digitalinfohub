/* Community backend configuration.

   Shared mode (default): posts and chat go to the Digital Infohub community API
   — community-api/worker.js, deployed on Freebuff Sites with a D1 database and
   an R2 bucket. Every visitor sees the same feed and the same four lounges, and
   nobody needs an account: the browser holds a random token and the server only
   ever stores its SHA-256 hash.

   Local mode: set mode to 'local' and posts, chat and media stay in this
   browser. Useful for working offline or before an API exists. Posts written
   while the API is unreachable are queued on the device and published when the
   connection comes back, in either mode.

   Only a public API origin belongs here — never a secret. The endpoint applies
   the trusted-domain allowlist, rate limits and report thresholds server-side. */
window.DIH_COMMUNITY_CONFIG = {
  mode: 'remote',
  apiBase: 'https://digitalinfohub-community-6knlj1.freebuff.site',
  /* Local development against community-api:
     npx wrangler dev -c community-api/wrangler.jsonc --port 8788
     then set apiBase to 'http://127.0.0.1:8788' (localhost is allowed by CORS). */
  bucket: 'community'
};
