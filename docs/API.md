# Content API and static content

The website and the API read **His work, Agenda, Contacts, Blog and Gallery** from one of two sources:

| `CONTENT_SOURCE` | Where the content comes from | When to use |
|---|---|---|
| `static` (default) | JSON files in `content/static/`, shipped with the code | Now, while content is being prepared and approved |
| `database` | The live data store the admin panel writes to (`DATA_DIR`) | Once the office manages content in the admin |

Everything else (home page, About, events, projects, messages, users) always uses the database.

## Switching from static to the database

1. Make sure the content in the admin is ready (or load it once with `npm run seed`).
2. In `.env`, set `CONTENT_SOURCE=database`.
3. Restart the app (cPanel → Setup Node.js App → **Restart**).
4. Check `https://your-domain/api/v1`: every section under `sources` should say `"database"`.

To go back, set `CONTENT_SOURCE=static` and restart. Nothing in the database is lost either way.

While the site is static, the admin shows a notice on those sections: edits are saved, but appear on the website only after the switch.

## Updating the static files

```bash
npm run static:export                  # rebuild from the starter content in seed/content.js
npm run static:export -- --from-data   # freeze what is in the database now (published items only)
```

Then commit `content/static/`. You can also edit the JSON files by hand: text fields hold `{ "en": "…", "sw": "…" }` (an empty `sw` falls back to English), and photos are referred to by their id in `media.json`.

Photos uploaded in the admin live in `public/uploads/`, which is not in git. If you freeze database content that uses them, keep those files on the server.

## Endpoints

Base URL: `https://your-domain/api/v1`. All endpoints are `GET`, public and read-only, and return only published content.

| Endpoint | Returns |
|---|---|
| `GET /api/v1` | List of endpoints and the current source of each section |
| `GET /api/v1/offices` | His work: all offices, current first |
| `GET /api/v1/offices/:slug` | One office with its work, impact, quote, agenda points, related posts and photos |
| `GET /api/v1/agenda` | Agenda pillars (`?featured=1` for the home-page set) |
| `GET /api/v1/contact` | Address, phone, email, WhatsApp, social links, map and the contact form URL |
| `GET /api/v1/posts` | Blog posts, newest first. Filters: `?office=`, `?category=` |
| `GET /api/v1/posts/:slug` | One post with its full content (HTML) |
| `GET /api/v1/gallery` | Photos and videos. Filters: `?office=`, `?type=photo` or `video` |

Common query parameters:

- `locale`: `en` (default) or `sw`
- `limit`: 1–50, default 12 (posts and gallery)
- `page`: from 1 (posts and gallery)

### Response shape

```json
{
  "data": [ { "slug": "secretary-general", "title": "Secretary General", "image": { "src": "https://…", "alt": "…", "width": 2000, "height": 1333, "variants": [ { "src": "https://…-480.webp", "width": 480 } ] } } ],
  "meta": { "section": "offices", "source": "static", "locale": "en", "pagination": { "page": 1, "limit": 12, "total": 4, "pages": 1 } }
}
```

`meta.pagination` appears on lists that page. Image URLs are absolute (built from `SITE_URL`). Text may contain `*asterisks*` around key words: the website shows these as highlights, so strip or style them in other apps.

Errors:

```json
{ "error": { "code": "not_found", "message": "No published post with that slug." } }
```

Codes: `not_found` (404), `method_not_allowed` (405), `rate_limited` (429, more than 120 requests a minute from one address), `server_error` (500).

### Calling the API from another website

Requests from the same site need nothing. For a browser app on another domain, list its origin in `.env`:

```
API_CORS_ORIGINS=https://app.example.com,https://www.partner.co.ke
```

Server-to-server calls (no browser) are not affected by this setting.

### Example

```js
const res = await fetch("https://your-domain/api/v1/posts?limit=3&locale=sw");
const { data, meta } = await res.json();
```

## Supabase

The SQL for a Supabase (PostgreSQL) database with the same structure is in [`supabase/`](../supabase/README.md): `schema.sql` creates the tables and security rules, and `seed.sql` loads the content (`npm run sql:export` regenerates it). Connecting the website to Supabase is a separate step: it would read from Supabase where `src/sources.js` now reads the database.

## Where the code is

| File | Purpose |
|---|---|
| `src/sources.js` | Chooses the static files or the database for each section |
| `src/routes/api.js` | The `/api/v1` endpoints |
| `scripts/export-static.js` | Builds `content/static/` |
| `content/static/*.json` | The static content |
| `tests/api.test.js` | Tests for both modes |
