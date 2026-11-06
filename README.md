# Hassan Omar: Official Website

A small, fast **Express** app built for **cPanel shared hosting**. It needs no database server and no build step on the server.

- Public site in **English and Kiswahili** (`/en`, `/sw`): Home, About, His work (one page per office), Agenda, Blog, Gallery, Events, Projects, Contact Us, Legal.
- Read-only **JSON API** at `/api/v1` for His work, Agenda, Contacts, Blog and Gallery, which can be served from **static files** (`content/static/`) or the **database**. See [docs/API.md](docs/API.md).
- Built-in **admin panel** at `/admin`: Admin and Editor roles, drafts, scheduled publishing, preview, a media library with automatic image optimisation, PDFs, the contact inbox with CSV export, and team management.
- Pages are rendered on the server with Nunjucks and styled with Tailwind CSS (pre-built). A few kilobytes of plain JavaScript add progressive enhancements; everything works without JavaScript.
- Content is stored in JSON files in `data/` (easy to back up). Uploads go to `public/uploads/`.

Lighthouse (mobile, throttled): Performance 95–99 · Accessibility 100 · Best Practices 100 · SEO 100. All pages pass axe WCAG 2.1 AA checks.

## Requirements

Node.js **22.12 or newer** (choose Node 22 in cPanel → Setup Node.js App). `sharp` (image optimisation) is optional: if the host cannot load it, uploads still work without resizing.

## Run locally

```bash
npm install
cp .env.example .env          # then set NODE_ENV=development and a SESSION_SECRET
npm run dev                   # http://localhost:3000  (restarts on code changes)
npm run watch:css             # in a second terminal while editing templates
npm test
```

On first start the site loads the starter content automatically (from `seed/content.js`). Open `/admin` to create the first Admin account.

## Build steps (run on your computer before deploying)

```bash
npm run build                 # copy fonts/Trix/icons + build public/css/site.css
node scripts/build-images.js  # only after changing photos in public/images/hassan (needs sharp)
```

The outputs are committed, so the server only runs `npm install` and `node app.js`.

## Content source and API

His work, Agenda, Contacts, Blog and Gallery come from `content/static/` while `CONTENT_SOURCE=static` (the default), and from the database once `CONTENT_SOURCE=database`. The same data is available as JSON at `/api/v1`. Rebuild the static files with `npm run static:export`. Details: **[docs/API.md](docs/API.md)**.

## Deploy

See **[docs/DEPLOY_CPANEL.md](docs/DEPLOY_CPANEL.md)**. Short version: create a Node.js app in cPanel with `app.js` as the startup file, add the `.env` values, run npm install, and restart.

## Project structure

| Path | What it is |
|---|---|
| `app.js` | Entry point (cPanel startup file) |
| `src/server.js` | Express app: security headers, sessions, static files, routes |
| `src/routes/public.js` | Public pages (`/:locale/...`: about, office pages such as `/secretary-general`, agenda, blog, gallery, events, projects, contact), 301 redirects from old URLs, contact form, `.ics` calendar files |
| `src/routes/admin.js` | Admin panel |
| `src/routes/seo.js` | `sitemap.xml`, `robots.txt` |
| `src/routes/api.js` | Read-only JSON API (`/api/v1`) |
| `src/sources.js` | Static files or database for His work, Agenda, Contacts, Blog, Gallery |
| `content/static/` | Static content served while `CONTENT_SOURCE=static` (`npm run static:export` rebuilds it) |
| `src/admin/schemas.js` | The fields editors see for each content type |
| `src/content.js` | Reads stored content and prepares it for templates (drafts, scheduling, languages) |
| `src/store.js` | JSON file storage (atomic writes, `.bak` copies) |
| `src/media.js` | Image upload processing (WebP sizes, blur placeholder, share image) |
| `src/contact.js`, `src/mail.js` | Contact form validation, spam protection, SMTP email |
| `views/` | Nunjucks templates (`pages/`, `sections/`, `partials/`, `admin/`, `macros.njk`) |
| `locales/en.json`, `locales/sw.json` | Interface text in English and Kiswahili |
| `styles/site.css` | Tailwind source with brand tokens; builds to `public/css/site.css` |
| `public/js/site.js`, `public/js/admin.js` | Small progressive enhancements |
| `seed/content.js` | Starter content (verified facts + clearly marked placeholders) |
| `tests/` | End-to-end tests (`npm test`) |
| `docs/` | Deployment, admin guide, content checklist, content review checklist |

## Brand

Green `#008000` leads, with amber `#F5A623` for accents only. Every text/background pair passes WCAG AA (see `styles/site.css`). Headings use Plus Jakarta Sans, body text Inter, and the hero name Anton. All fonts are self-hosted.

## Security and privacy

- Strict Content Security Policy with nonces, HSTS in production, `frame-ancestors 'none'`, no `X-Powered-By`.
- Admin: bcrypt passwords (minimum 10 characters), signed HTTP-only session cookies, CSRF tokens on every form, sign-in rate limiting, sessions revoked when a password or role changes, Admin/Editor roles.
- Contact form: server-side validation, honeypot, minimum fill time, 5 messages per hour per connection (salted IP hash; raw IPs are never stored), optional Cloudflare Turnstile, consent timestamp.
- Rich text is sanitized (allowlist) on save and again on display. CSV exports neutralise spreadsheet formulas.
- Visitors get no cookies except the optional language preference. Analytics (Plausible) are cookieless.
