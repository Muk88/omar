# Supabase database

| File | What it does |
|---|---|
| `schema.sql` | Creates the tables, checks, indexes, `updated_at` triggers, Row Level Security policies and a public `media` Storage bucket. Safe to run again. |
| `seed.sql` | Loads the website's content (starter content by default). Run after `schema.sql`. |

## Set up

1. Create a project at supabase.com (region close to Kenya, e.g. Frankfurt or London).
2. **SQL Editor → New query**: paste `schema.sql`, click **Run**.
3. New query: paste `seed.sql`, click **Run**.
4. **Table Editor** now shows the content.

To load what the live website holds instead of the starter content, on the server run `npm run sql:export -- --from-data`, then run the new `seed.sql`.

## Tables

| Website section | Table(s) |
|---|---|
| His work | `offices` (impact and agenda points are jsonb lists) |
| Agenda | `pillars` |
| Contacts and site settings | `site_settings` (one row) |
| Blog | `posts` |
| Gallery | `gallery` |
| Events, projects | `events` + `event_photos`, `projects` + `project_photos` |
| About | `about_page` (one row), `timeline` |
| Home | `home_page` (one row: slides, key numbers, video) |
| Legal | `legal_pages` (one row) |
| Photos and PDFs | `media`, `documents` |
| In the media | `press_links` |
| Contact form inbox | `messages` (private) |
| Admin panel accounts | `admin_users` (private, bcrypt hashes) |

Conventions:

- Two-language text is jsonb `{"en": "…", "sw": "…"}`. An empty `sw` falls back to English on the website.
- Column names are snake_case versions of the app's fields: `publishAt` → `publish_at`, `coverImage` → `cover_image`, `navLabel` → `nav_label`, `order` → `sort_order`, gallery `date` → `taken_on`.
- Photos are referenced by `media.id`. Posts, events, projects and photos are linked to an office by its `slug`. Renaming a slug updates those links automatically.

## Security

- Row Level Security is on for every table.
- The **anon** key (safe in a browser) can only **read**: published, non-scheduled posts, events and projects, plus the other public content.
- Nobody can write with the anon key.
- `messages` and `admin_users` cannot be read with the anon key at all.
- The website's server uses the **service_role** key, which bypasses RLS. Keep that key in `.env` on the server only and never in browser code.
