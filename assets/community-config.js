/* Community backend configuration.

   Local mode (default): posts, chat and media stay in this browser. Nothing
   leaves the device, so the homepage is fully usable with no backend at all.

   Shared mode: create a Supabase project, run community/schema.sql in its SQL
   editor (it creates the tables, RLS policies, rate limits, the domain
   allowlist trigger and the `community` storage bucket), then paste the
   project URL and the *public anon* key below and set mode to 'supabase'.

   Only ever put the anon key here. It is designed to be public and is bound by
   the RLS policies; a service_role key must never appear in this file. */
window.DIH_COMMUNITY_CONFIG = {
  mode: 'local',
  url: '',
  anonKey: '',
  bucket: 'community'
};
