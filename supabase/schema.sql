-- =============================================================================
-- Sen. Hassan Omar Hassan website: Supabase (PostgreSQL) schema
--
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to re-run: every object uses IF NOT EXISTS / OR REPLACE / DROP … IF EXISTS.
-- Then (optional) run supabase/seed.sql to load the starter content.
--
-- Design
--   * Text in two languages is stored as jsonb: {"en": "…", "sw": "…"}  (domain: l10n).
--     An empty "sw" falls back to English on the website.
--   * Words between *asterisks* in titles and quotes are highlighted by the website.
--   * Ids are text so records can move over from the current JSON store unchanged.
--   * Short ordered lists edited as a whole (impact points, slides, social links…) are jsonb arrays.
--   * Row Level Security: anyone (the public "anon" key) may READ published content only.
--     All writes go through the website's server with the service_role key, which bypasses RLS.
--     Messages, admin users and drafts are never readable with the anon key.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Types and helpers
-- ---------------------------------------------------------------------------

do $$ begin
  create domain public.l10n as jsonb
    default '{"en": "", "sw": ""}'::jsonb
    check (jsonb_typeof(value) = 'object');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.publish_status as enum ('draft', 'published');
exception when duplicate_object then null; end $$;

-- New text ids: 16 random hex characters (gen_random_uuid is built in; no extension needed).
create or replace function public.new_id() returns text
language sql volatile set search_path = '' as $$
  select substr(replace(gen_random_uuid()::text, '-', ''), 1, 16)
$$;

-- Keeps updated_at current on every UPDATE.
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Visible to the public: published, and not scheduled for later.
create or replace function public.is_live(s public.publish_status, publish_at timestamptz) returns boolean
language sql stable set search_path = '' as $$
  select s = 'published'::public.publish_status and (publish_at is null or publish_at <= now())
$$;

-- ---------------------------------------------------------------------------
-- Media library and documents
-- ---------------------------------------------------------------------------

create table if not exists public.media (
  id          text primary key default public.new_id(),
  src         text not null,                       -- main file URL, e.g. /images/hassan/v/x.webp or a Storage URL
  width       integer not null default 1200,
  height      integer not null default 800,
  variants    jsonb not null default '[]',         -- [{"src": "…-480.webp", "w": 480}, …]
  blur        text not null default '',            -- tiny data: URI placeholder
  og          text not null default '',            -- 1200×630 JPEG for link previews
  alt         public.l10n not null default '{"en": "", "sw": ""}',
  caption     public.l10n not null default '{"en": "", "sw": ""}',
  credit      text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.documents (
  id          text primary key default public.new_id(),
  src         text not null,                       -- PDF URL
  title       public.l10n not null default '{"en": "", "sw": ""}',
  size        integer,
  mimetype    text not null default 'application/pdf',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- His work: offices (Secretary General, EALA, Senator, Human Rights…)
-- ---------------------------------------------------------------------------

create table if not exists public.offices (
  id            text primary key default public.new_id(),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title         public.l10n not null default '{"en": "", "sw": ""}',
  nav_label     public.l10n not null default '{"en": "", "sw": ""}',
  organisation  public.l10n not null default '{"en": "", "sw": ""}',
  period        public.l10n not null default '{"en": "", "sw": ""}',
  status        text not null default 'current' check (status in ('current', 'former')),
  image         text references public.media (id) on delete set null,   -- page header photo
  photo         text references public.media (id) on delete set null,   -- photo beside "his work"
  intro         public.l10n not null default '{"en": "", "sw": ""}',
  body          public.l10n not null default '{"en": "", "sw": ""}',    -- rich text (HTML)
  impact        jsonb not null default '[]',   -- [{"title": l10n, "text": l10n}, …]
  quote         public.l10n not null default '{"en": "", "sw": ""}',
  quote_source  public.l10n not null default '{"en": "", "sw": ""}',    -- for the office's records; not shown
  agenda_title  public.l10n not null default '{"en": "", "sw": ""}',
  agenda        jsonb not null default '[]',   -- [{"title": l10n, "text": l10n}, …]
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  constraint offices_reserved_slug check (slug not in (
    'about', 'work', 'projects', 'agenda', 'vision', 'uda', 'blog', 'news', 'gallery', 'media', 'events', 'contact', 'legal', 'admin', 'api'))
);

-- ---------------------------------------------------------------------------
-- Agenda pillars
-- ---------------------------------------------------------------------------

create table if not exists public.pillars (
  id          text primary key default public.new_id(),
  slug        text not null unique,
  title       public.l10n not null default '{"en": "", "sw": ""}',
  summary     public.l10n not null default '{"en": "", "sw": ""}',
  body        public.l10n not null default '{"en": "", "sw": ""}',      -- rich text (HTML)
  icon        text not null default 'briefcase' check (icon in (
                'briefcase', 'anchor', 'heart-pulse', 'graduation-cap', 'droplets', 'building', 'palmtree', 'shield', 'users')),
  featured    boolean not null default false,                         -- shown on the home page
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Blog
-- ---------------------------------------------------------------------------

create table if not exists public.posts (
  id           text primary key default public.new_id(),
  slug         text not null unique,
  title        public.l10n not null default '{"en": "", "sw": ""}',
  excerpt      public.l10n not null default '{"en": "", "sw": ""}',
  content      public.l10n not null default '{"en": "", "sw": ""}',     -- rich text (HTML)
  cover_image  text references public.media (id) on delete set null,
  category     text not null default 'news' check (category in ('news', 'press-statement', 'speech', 'party', 'mombasa')),
  office       text references public.offices (slug) on update cascade on delete set null,
  tags         text[] not null default '{}',
  featured     boolean not null default false,
  status       public.publish_status not null default 'draft',
  publish_at   timestamptz,                                            -- null = when published; future = scheduled
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Gallery (photos and YouTube videos)
-- ---------------------------------------------------------------------------

create table if not exists public.gallery (
  id           text primary key default public.new_id(),
  type         text not null default 'photo' check (type in ('photo', 'video')),
  image        text references public.media (id) on delete cascade,
  youtube_url  text not null default '',
  caption      public.l10n not null default '{"en": "", "sw": ""}',
  album        text not null default '',
  office       text references public.offices (slug) on update cascade on delete set null,
  taken_on     date,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint gallery_has_content check ((type = 'photo' and image is not null) or (type = 'video' and youtube_url <> ''))
);

-- ---------------------------------------------------------------------------
-- Events and projects (with their own photo galleries)
-- ---------------------------------------------------------------------------

create table if not exists public.events (
  id           text primary key default public.new_id(),
  slug         text not null unique,
  title        public.l10n not null default '{"en": "", "sw": ""}',
  summary      public.l10n not null default '{"en": "", "sw": ""}',
  description  public.l10n not null default '{"en": "", "sw": ""}',     -- rich text (HTML)
  image        text references public.media (id) on delete set null,
  start_date   timestamptz not null,
  end_date     timestamptz,
  venue        text not null default '',
  town         text not null default '',
  map_url      text not null default '',
  scope        text not null default 'mombasa' check (scope in ('mombasa', 'national')),
  office       text references public.offices (slug) on update cascade on delete set null,
  status       public.publish_status not null default 'draft',
  publish_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint events_dates check (end_date is null or end_date >= start_date)
);

create table if not exists public.event_photos (
  event_id  text not null references public.events (id) on delete cascade,
  media_id  text not null references public.media (id) on delete cascade,
  position  integer not null default 0,
  primary key (event_id, media_id)
);

create table if not exists public.projects (
  id           text primary key default public.new_id(),
  slug         text not null unique,
  title        public.l10n not null default '{"en": "", "sw": ""}',
  summary      public.l10n not null default '{"en": "", "sw": ""}',
  goal         public.l10n not null default '{"en": "", "sw": ""}',
  impact       public.l10n not null default '{"en": "", "sw": ""}',     -- rich text (HTML)
  location     text not null default '',
  cover_image  text references public.media (id) on delete set null,
  category     text not null default 'community' check (category in ('youth', 'education', 'health', 'rights', 'community', 'legislation')),
  stage        text not null default 'ongoing' check (stage in ('planned', 'ongoing', 'completed')),
  office       text references public.offices (slug) on update cascade on delete set null,
  status       public.publish_status not null default 'draft',
  publish_at   timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.project_photos (
  project_id  text not null references public.projects (id) on delete cascade,
  media_id    text not null references public.media (id) on delete cascade,
  position    integer not null default 0,
  primary key (project_id, media_id)
);

-- ---------------------------------------------------------------------------
-- About: journey timeline, press links
-- ---------------------------------------------------------------------------

create table if not exists public.timeline (
  id           text primary key default public.new_id(),
  title        public.l10n not null default '{"en": "", "sw": ""}',
  period       text not null default '',
  role         text not null default 'student' check (role in ('student', 'rights', 'senate', 'eala', 'uda')),
  description  public.l10n not null default '{"en": "", "sw": ""}',
  highlights   jsonb not null default '[]',    -- [l10n, …]
  image        text references public.media (id) on delete set null,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table if not exists public.press_links (
  id          text primary key default public.new_id(),
  title       text not null,
  outlet      text not null default '',
  url         text not null check (url ~* '^https?://'),
  published_on date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Single-row settings and pages (one row each, id is always true)
-- ---------------------------------------------------------------------------

-- Contacts and site-wide settings
create table if not exists public.site_settings (
  id               boolean primary key default true check (id),
  phone            text not null default '',
  email            text not null default '',
  media_email      text not null default '',
  address          public.l10n not null default '{"en": "", "sw": ""}',
  whatsapp         text not null default '',           -- digits only, e.g. 2547XXXXXXXX
  map_embed_url    text not null default '' check (map_embed_url = '' or map_embed_url like 'https://www.openstreetmap.org/%'),
  socials          jsonb not null default '[]',        -- [{"platform": "x|facebook|instagram|tiktok|youtube", "url": "…", "handle": "…"}]
  published_by     public.l10n not null default '{"en": "", "sw": ""}',
  party_url        text not null default '',
  profile_pdf      text references public.documents (id) on delete set null,
  manifesto_pdf    text references public.documents (id) on delete set null,
  press_kit        text references public.documents (id) on delete set null,
  header_agenda    text references public.media (id) on delete set null,
  header_blog      text references public.media (id) on delete set null,
  header_gallery   text references public.media (id) on delete set null,
  header_events    text references public.media (id) on delete set null,
  header_projects  text references public.media (id) on delete set null,
  header_contact   text references public.media (id) on delete set null,
  updated_at       timestamptz not null default now()
);

create table if not exists public.home_page (
  id             boolean primary key default true check (id),
  slides         jsonb not null default '[]',   -- [{"image", "office", "role": l10n, "period": l10n, "year", "quote": l10n, "isQuote", "source": l10n}]
  video_thumb    text references public.media (id) on delete set null,
  about_heading  public.l10n not null default '{"en": "", "sw": ""}',
  about_body     public.l10n not null default '{"en": "", "sw": ""}',
  about_image    text references public.media (id) on delete set null,
  key_numbers    jsonb not null default '[]',   -- [{"value", "prefix", "suffix", "label": l10n}]
  youtube_url    text not null default '',
  video_title    public.l10n not null default '{"en": "", "sw": ""}',
  updated_at     timestamptz not null default now()
);

create table if not exists public.about_page (
  id              boolean primary key default true check (id),
  intro           public.l10n not null default '{"en": "", "sw": ""}',
  portrait        text references public.media (id) on delete set null,
  biography       public.l10n not null default '{"en": "", "sw": ""}',   -- rich text (HTML)
  "values"        jsonb not null default '[]',                          -- [{"title": l10n, "text": l10n}]
  personal_story  public.l10n not null default '{"en": "", "sw": ""}',
  story_image     text references public.media (id) on delete set null,
  updated_at      timestamptz not null default now()
);

create table if not exists public.legal_pages (
  id            boolean primary key default true check (id),
  last_updated  date not null default current_date,
  privacy       public.l10n not null default '{"en": "", "sw": ""}',
  terms         public.l10n not null default '{"en": "", "sw": ""}',
  cookies       public.l10n not null default '{"en": "", "sw": ""}',
  updated_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Private: contact messages and admin accounts (server / service_role only)
-- ---------------------------------------------------------------------------

create table if not exists public.messages (
  id            text primary key default public.new_id(),
  type          text not null default 'general' check (type in ('general', 'media')),
  name          text not null check (char_length(name) between 1 and 100),
  email         text not null check (char_length(email) <= 200),
  phone         text not null default '' check (char_length(phone) <= 30),
  organisation  text not null default '' check (char_length(organisation) <= 150),
  subject       text not null check (char_length(subject) between 1 and 150),
  message       text not null check (char_length(message) between 1 and 5000),
  status        text not null default 'new' check (status in ('new', 'read', 'replied')),
  notes         text not null default '',
  locale        text not null default 'en' check (locale in ('en', 'sw')),
  consent_at    timestamptz not null default now(),   -- Data Protection Act: when the sender agreed
  ip_hash       text not null default '',             -- salted hash, never the raw IP
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Admin panel accounts (the website's own sign-in; passwords are bcrypt hashes).
create table if not exists public.admin_users (
  id               text primary key default public.new_id(),
  email            text not null unique check (email = lower(email)),
  name             text not null,
  role             text not null default 'editor' check (role in ('admin', 'editor')),
  password_hash    text not null,
  session_version  integer not null default 1,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------

create index if not exists offices_order_idx       on public.offices (status, sort_order);
create index if not exists pillars_order_idx       on public.pillars (sort_order);
create index if not exists posts_live_idx          on public.posts (status, publish_at desc);
create index if not exists posts_office_idx        on public.posts (office);
create index if not exists posts_featured_idx      on public.posts (featured) where featured;
create index if not exists gallery_office_idx      on public.gallery (office);
create index if not exists gallery_date_idx        on public.gallery (taken_on desc nulls last, created_at desc);
create index if not exists events_start_idx        on public.events (start_date);
create index if not exists events_office_idx       on public.events (office);
create index if not exists projects_office_idx     on public.projects (office);
create index if not exists timeline_order_idx      on public.timeline (sort_order);
create index if not exists messages_status_idx     on public.messages (status, created_at desc);
create index if not exists messages_ip_recent_idx  on public.messages (ip_hash, created_at desc);
create index if not exists event_photos_order_idx  on public.event_photos (event_id, position);
create index if not exists project_photos_order_idx on public.project_photos (project_id, position);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'media', 'documents', 'offices', 'pillars', 'posts', 'gallery', 'events', 'projects', 'timeline', 'press_links',
    'site_settings', 'home_page', 'about_page', 'legal_pages', 'messages', 'admin_users']
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', t);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

do $$
declare t text;
begin
  -- Turn RLS on everywhere. With no policy, a table is closed to the anon/authenticated keys.
  foreach t in array array[
    'media', 'documents', 'offices', 'pillars', 'posts', 'gallery', 'events', 'event_photos', 'projects', 'project_photos',
    'timeline', 'press_links', 'site_settings', 'home_page', 'about_page', 'legal_pages', 'messages', 'admin_users']
  loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  -- Public read for content that has no draft state.
  foreach t in array array[
    'media', 'documents', 'offices', 'pillars', 'gallery', 'timeline', 'press_links',
    'site_settings', 'home_page', 'about_page', 'legal_pages']
  loop
    execute format('drop policy if exists "Public can read" on public.%I', t);
    execute format('create policy "Public can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
end $$;

-- Drafts and scheduled items stay hidden from the public.
drop policy if exists "Public can read live posts" on public.posts;
create policy "Public can read live posts" on public.posts
  for select to anon, authenticated using (public.is_live(status, publish_at));

drop policy if exists "Public can read live events" on public.events;
create policy "Public can read live events" on public.events
  for select to anon, authenticated using (public.is_live(status, publish_at));

drop policy if exists "Public can read live projects" on public.projects;
create policy "Public can read live projects" on public.projects
  for select to anon, authenticated using (public.is_live(status, publish_at));

drop policy if exists "Public can read photos of live events" on public.event_photos;
create policy "Public can read photos of live events" on public.event_photos
  for select to anon, authenticated using (exists (
    select 1 from public.events e where e.id = event_id and public.is_live(e.status, e.publish_at)));

drop policy if exists "Public can read photos of live projects" on public.project_photos;
create policy "Public can read photos of live projects" on public.project_photos
  for select to anon, authenticated using (exists (
    select 1 from public.projects p where p.id = project_id and public.is_live(p.status, p.publish_at)));

-- messages and admin_users: no policies on purpose. Only the server (service_role) can read or write them.

-- ---------------------------------------------------------------------------
-- Storage bucket for uploaded photos and PDFs (public read; uploads via the server)
-- ---------------------------------------------------------------------------

do $$ begin
  if to_regclass('storage.buckets') is not null then   -- skipped on plain PostgreSQL
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('media', 'media', true, 15728640,
            array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'])
    on conflict (id) do nothing;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Single-row settings start empty so the site always finds a row
-- ---------------------------------------------------------------------------

insert into public.site_settings (id) values (true) on conflict (id) do nothing;
insert into public.home_page (id)     values (true) on conflict (id) do nothing;
insert into public.about_page (id)    values (true) on conflict (id) do nothing;
insert into public.legal_pages (id)   values (true) on conflict (id) do nothing;
