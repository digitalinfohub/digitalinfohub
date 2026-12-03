-- Digital Infohub — community backend for Supabase (free tier).
-- Anonymous-first: the browser holds the public anon key and talks to PostgREST
-- and Storage directly, so every rule that matters lives here in SQL/RLS.
--
-- Run once in the Supabase SQL editor (or `supabase db push`).
-- Re-running is safe: tables/indexes use IF NOT EXISTS, policies are dropped
-- first, and the allowlist seeds are idempotent.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Allowlists (checked by trigger and readable by the client for early UX)
-- ---------------------------------------------------------------------------
create table if not exists public.allowed_domains (
  host text primary key
);

create table if not exists public.blocked_domains (
  host text primary key
);

insert into public.allowed_domains (host) values
  ('youtube.com'), ('youtu.be'), ('x.com'), ('twitter.com'), ('instagram.com'),
  ('threads.net'), ('bsky.app'), ('tiktok.com'), ('reddit.com'), ('linkedin.com'),
  ('twitch.tv'), ('github.com'), ('gitlab.com'), ('itch.io'), ('gd.games'),
  ('codepen.io'), ('figma.com'), ('behance.net'), ('dribbble.com'), ('etsy.com'),
  ('shopify.com'), ('gumroad.com'), ('ko-fi.com'), ('patreon.com'),
  ('digitalinfohub.net')
on conflict (host) do nothing;

-- URL shorteners are blocked even though some could redirect to allowed sites:
-- they hide the destination, which is exactly the phishing pattern we refuse.
insert into public.blocked_domains (host) values
  ('bit.ly'), ('tinyurl.com'), ('t.co'), ('goo.gl'), ('ow.ly'), ('is.gd'),
  ('buff.ly'), ('rebrand.ly'), ('cutt.ly'), ('shorturl.at')
on conflict (host) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Content tables
-- ---------------------------------------------------------------------------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  handle text not null check (length(handle) between 2 and 32),
  channel text not null default 'showcase'
    check (channel in ('showcase','general','creative-showcase','tech-and-tools','japan-and-travel')),
  body text not null check (length(body) between 1 and 500),
  link text check (link is null or (link like 'https://%' and length(link) <= 300)),
  media_url text,
  media_type text check (media_type in ('image','video')),
  tags text[] not null default '{}',
  reports int not null default 0,
  hidden boolean not null default false,
  client_hash text
);
comment on table public.posts is 'Community showcase posts. body is plain text; the client renders it with textContent (no HTML).';

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  handle text not null check (length(handle) between 2 and 32),
  channel text not null default 'general'
    check (channel in ('general','creative-showcase','tech-and-tools','japan-and-travel')),
  body text not null check (length(body) between 1 and 400),
  link text check (link is null or (link like 'https://%' and length(link) <= 300)),
  reports int not null default 0,
  hidden boolean not null default false
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  target_type text not null check (target_type in ('post','message')),
  target_id uuid not null,
  reason text check (reason is null or length(reason) <= 200),
  session_id text not null
);

create table if not exists public.blocks (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  blocked_session_id text not null,
  unique (session_id, blocked_session_id)
);

-- One report per session per target: stops report-bombing as a DoS vector.
create unique index if not exists reports_unique_per_session
  on public.reports (target_type, target_id, session_id);

create index if not exists posts_created_idx on public.posts (created_at desc);
create index if not exists posts_channel_idx on public.posts (channel, created_at desc);
create index if not exists posts_visible_idx on public.posts (created_at desc) where hidden = false;
create index if not exists messages_created_idx on public.messages (created_at desc);
create index if not exists messages_channel_idx on public.messages (channel, created_at desc);
create index if not exists blocks_session_idx on public.blocks (session_id);

-- ---------------------------------------------------------------------------
-- 3. Rate limiting (server-side, keyed on the anonymous session id)
-- ---------------------------------------------------------------------------
create table if not exists public.rate_events (
  id bigserial primary key,
  session_id text not null,
  kind text not null check (kind in ('post','message')),
  created_at timestamptz not null default now()
);
create index if not exists rate_events_session_idx
  on public.rate_events (session_id, kind, created_at desc);

-- Called from the INSERT policies below. Security definer because the anon
-- role must not be able to read or write rate_events directly.
create or replace function public.rate_limit_ok(p_session text, p_kind text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  n int;
begin
  if p_session is null or length(p_session) < 8 or length(p_session) > 64 then
    return false;
  end if;

  -- Serialise checks for one session so parallel requests cannot slip past.
  perform pg_advisory_xact_lock(hashtext('dih_rl:' || p_session));

  if p_kind = 'message' then
    select count(*) into n from rate_events
     where session_id = p_session and kind = 'message'
       and created_at > now() - interval '3 seconds';
    if n > 0 then return false; end if;

    select count(*) into n from rate_events
     where session_id = p_session and kind = 'message'
       and created_at > now() - interval '1 minute';
    if n >= 20 then return false; end if;

  elsif p_kind = 'post' then
    select count(*) into n from rate_events
     where session_id = p_session and kind = 'post'
       and created_at > now() - interval '1 hour';
    if n >= 5 then return false; end if;

  else
    return false;
  end if;

  insert into rate_events (session_id, kind) values (p_session, p_kind);
  delete from rate_events where created_at < now() - interval '2 hours';
  return true;
end;
$$;

-- ---------------------------------------------------------------------------
-- 4. Link safety: https only, root-hostname allowlist, shorteners rejected
-- ---------------------------------------------------------------------------
create or replace function public.root_host(p_url text)
returns text
language plpgsql
immutable
as $$
declare
  host text;
  parts text[];
  n int;
begin
  if p_url is null then return null; end if;
  if p_url not like 'https://%' then return null; end if;

  -- authority = everything between "https://" and the first / ? or #.
  host := lower(split_part(split_part(split_part(p_url, '://', 2), '/', 1), '?', 1));
  host := split_part(host, '#', 1);
  host := split_part(host, ':', 1);          -- drop any port
  if host = '' or position('@' in host) > 0 then return null; end if;  -- no userinfo
  if host ~ '^[0-9.]+$' then return null;    -- no bare IPv4 literals
  if host like '[%' then return null;        -- no IPv6 literals
  if host not like '%.%' then return null;
  if length(host) > 253 then return null;    -- max DNS name length

  parts := string_to_array(host, '.');
  n := array_length(parts, 1);
  if n is null or n < 2 then return null; end if;
  return parts[n - 1] || '.' || parts[n];    -- root hostname (last two labels)
end;
$$;

create or replace function public.assert_safe_link()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  h text;
begin
  if new.link is null then
    return new;
  end if;

  if length(new.link) > 300 or new.link !~ '^https://' then
    raise exception 'link must be an https URL under 300 characters'
      using errcode = 'check_violation';
  end if;
  if new.link ~ '\s' then
    raise exception 'link contains whitespace' using errcode = 'check_violation';
  end if;

  h := public.root_host(new.link);
  if h is null then
    raise exception 'link is not a valid https hostname' using errcode = 'check_violation';
  end if;
  if exists (select 1 from blocked_domains b where b.host = h) then
    raise exception 'link shorteners are not allowed' using errcode = 'check_violation';
  end if;
  if not exists (select 1 from allowed_domains a where a.host = h) then
    raise exception 'domain % is not on the trusted list', h
      using errcode = 'check_violation';
  end if;

  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 5. Row sanitation triggers
-- ---------------------------------------------------------------------------
create or replace function public.sanitize_post()
returns trigger
language plpgsql
as $$
declare
  clean_tags text[] := '{}';
  t text;
begin
  new.body := btrim(new.body);
  new.handle := btrim(new.handle);

  if new.handle ~ '[<>]' or new.handle ~* 'https?://' then
    raise exception 'handle may not contain markup or links' using errcode = 'check_violation';
  end if;
  if new.body = '' then
    raise exception 'body is empty' using errcode = 'check_violation';
  end if;
  if length(new.body) > 500 then
    raise exception 'post is longer than 500 characters' using errcode = 'check_violation';
  end if;

  -- Only the five hub topics survive; everything else is dropped silently.
  foreach t in array coalesce(new.tags, '{}') loop
    t := lower(btrim(t));
    t := regexp_replace(t, '^#', '');
    if t in ('creativestudio','japandesk','gamedev','techtips','showcase')
       or t in ('creative-studio','japan-desk','game-dev','tech-tips') then
      clean_tags := array_append(clean_tags, t);
    end if;
  end loop;
  new.tags := (select coalesce(array_agg(distinct x), '{}'::text[]) from unnest(clean_tags) x);

  if new.media_url is null and new.media_type is not null then
    raise exception 'media_type requires media_url' using errcode = 'check_violation';
  end if;
  if new.media_url is not null then
    if new.media_type is null then
      raise exception 'media_url requires media_type' using errcode = 'check_violation';
    end if;
    if new.media_url !~ '^https://' or length(new.media_url) > 500 then
      raise exception 'media_url must be an https URL under 500 characters'
        using errcode = 'check_violation';
    end if;
  end if;

  new.hidden := false;
  new.reports := 0;
  return new;
end;
$$;

create or replace function public.sanitize_message()
returns trigger
language plpgsql
as $$
begin
  new.body := btrim(new.body);
  new.handle := btrim(new.handle);
  if new.handle ~ '[<>]' then
    raise exception 'handle may not contain markup' using errcode = 'check_violation';
  end if;
  if new.body = '' then
    raise exception 'message is empty' using errcode = 'check_violation';
  end if;
  new.hidden := false;
  new.reports := 0;
  return new;
end;
$$;

drop trigger if exists posts_link_guard on public.posts;
create trigger posts_link_guard before insert on public.posts
  for each row execute function public.assert_safe_link();

drop trigger if exists posts_sanitize on public.posts;
create trigger posts_sanitize before insert on public.posts
  for each row execute function public.sanitize_post();

drop trigger if exists messages_link_guard on public.messages;
create trigger messages_link_guard before insert on public.messages
  for each row execute function public.assert_safe_link();

drop trigger if exists messages_sanitize on public.messages;
create trigger messages_sanitize before insert on public.messages
  for each row execute function public.sanitize_message();

-- ---------------------------------------------------------------------------
-- 6. Reports: count them, auto-hide after three independent reports
-- ---------------------------------------------------------------------------
create or replace function public.count_report()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.target_type = 'post' then
    update posts set reports = reports + 1,
                     hidden = (reports + 1 >= 3)
     where id = new.target_id;
  elsif new.target_type = 'message' then
    update messages set reports = reports + 1,
                        hidden = (reports + 1 >= 3)
     where id = new.target_id;
  end if;
  return new;
end;
$$;

drop trigger if exists reports_count on public.reports;
create trigger reports_count after insert on public.reports
  for each row execute function public.count_report();

-- ---------------------------------------------------------------------------
-- 7. Self-service hide (anonymous author has no JWT, so prove ownership with
--    the session id they already know)
-- ---------------------------------------------------------------------------
create or replace function public.hide_own_post(p_id uuid, p_session text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  changed int;
begin
  update posts set hidden = true
   where id = p_id and session_id = p_session and length(p_session) >= 8;
  get diagnostics changed = row_count;
  return changed > 0;
end;
$$;

create or replace function public.hide_own_message(p_id uuid, p_session text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  changed int;
begin
  update messages set hidden = true
   where id = p_id and session_id = p_session and length(p_session) >= 8;
  get diagnostics changed = row_count;
  return changed > 0;
end;
$$;

-- ---------------------------------------------------------------------------
-- 8. Privileges: default-deny, then the smallest surface the client needs
-- ---------------------------------------------------------------------------
revoke all on public.posts, public.messages, public.reports, public.blocks,
              public.rate_events, public.allowed_domains, public.blocked_domains
  from anon, authenticated;

-- session_id and client_hash are deliberately not readable by others.
grant select (id, created_at, handle, channel, body, link, media_url, media_type,
              tags, reports, hidden)
  on public.posts to anon;
grant select (id, created_at, handle, channel, body, link, reports, hidden)
  on public.messages to anon;
grant select (host) on public.allowed_domains to anon;
grant select (host) on public.blocked_domains to anon;

grant insert (session_id, handle, channel, body, link, media_url, media_type, tags, client_hash)
  on public.posts to anon;
grant insert (session_id, handle, channel, body, link)
  on public.messages to anon;
grant insert (target_type, target_id, reason, session_id) on public.reports to anon;
grant insert (session_id, blocked_session_id) on public.blocks to anon;

grant execute on function public.rate_limit_ok(text, text) to anon;
grant execute on function public.hide_own_post(uuid, text) to anon;
grant execute on function public.hide_own_message(uuid, text) to anon;

-- ---------------------------------------------------------------------------
-- 9. RLS policies
-- ---------------------------------------------------------------------------
alter table public.posts enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;
alter table public.blocks enable row level security;
alter table public.rate_events enable row level security;
alter table public.allowed_domains enable row level security;
alter table public.blocked_domains enable row level security;

drop policy if exists posts_read on public.posts;
create policy posts_read on public.posts
  for select to anon using (hidden = false);

drop policy if exists posts_insert on public.posts;
create policy posts_insert on public.posts
  for insert to anon
  with check (
    hidden = false
    and length(session_id) between 8 and 64
    and public.rate_limit_ok(session_id, 'post')
  );

drop policy if exists messages_read on public.messages;
create policy messages_read on public.messages
  for select to anon using (hidden = false);

drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages
  for insert to anon
  with check (
    hidden = false
    and length(session_id) between 8 and 64
    and public.rate_limit_ok(session_id, 'message')
  );

drop policy if exists reports_insert on public.reports;
create policy reports_insert on public.reports
  for insert to anon
  with check (length(session_id) between 8 and 64);

-- Blocks are write-only for anon: no select policy, so a visitor can file a
-- mute without being able to enumerate anyone else's. The client keeps its own
-- local mute list; these rows are moderation telemetry and become portable
-- once optional accounts exist.
drop policy if exists blocks_insert on public.blocks;
create policy blocks_insert on public.blocks
  for insert to anon
  with check (length(session_id) between 8 and 64);

drop policy if exists domains_read_allowed on public.allowed_domains;
create policy domains_read_allowed on public.allowed_domains
  for select to anon using (true);

drop policy if exists domains_read_blocked on public.blocked_domains;
create policy domains_read_blocked on public.blocked_domains
  for select to anon using (true);

-- No anon policies on rate_events: only the definer functions touch it.

-- ---------------------------------------------------------------------------
-- 10. Storage bucket + policies
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'community', 'community', true, 18874368,
  array['image/webp','image/jpeg','image/png','video/mp4','video/webm']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 18874368,
      allowed_mime_types = array['image/webp','image/jpeg','image/png','video/mp4','video/webm'];

-- RLS is on by default for storage.objects in Supabase; setting it again is
-- harmless and makes this file safe to run on a project where it was disabled.
alter table storage.objects enable row level security;

drop policy if exists community_read on storage.objects;
create policy community_read on storage.objects
  for select using (bucket_id = 'community');

-- Anonymous uploads cannot be bound to a verified identity: the path prefix is
-- asserted by the client. Media is content-addressed by a random id and any
-- abuse is handled by reporting + bucket cleanup, not by trusting the prefix.
drop policy if exists community_upload on storage.objects;
create policy community_upload on storage.objects
  for insert to anon
  with check (
    bucket_id = 'community'
    and (storage.foldername(name))[1] in ('anon', 'posts')
    and lower(coalesce(metadata->>'mimetype', '')) in
        ('image/webp','image/jpeg','image/png','video/mp4','video/webm')
    and case
          when lower(coalesce(metadata->>'mimetype','')) like 'image/%'
            then coalesce((metadata->>'size')::bigint, 0) <= 5242880
          else coalesce((metadata->>'size')::bigint, 0) <= 18874368
        end
  );
