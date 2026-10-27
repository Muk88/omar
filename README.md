# Hassan Omar: Official Website

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion + Payload CMS 3 (admin at `/admin`).

## Run locally

```bash
npm install
cp .env.example .env.local   # set PAYLOAD_SECRET; DATABASE_URI defaults to a local SQLite file
npm run dev                  # site: http://localhost:3000  ·  admin: http://localhost:3000/admin
npm run cms:seed             # (dev server running) load the starter content and official photos
npm run lint
npm run build
```

The first account created at `/admin` becomes an **Admin**; Admins invite Editors.

After changing CMS fields in `src/cms/`, run `npm run cms:generate` (with the dev server running) to refresh the admin import map and `src/payload-types.ts`. This replaces the `payload` CLI, which currently fails on Node 22.22 due to a tsx/undici loader clash.

## Structure

| Path | Purpose |
|---|---|
| `src/app/(frontend)/[locale]/` | Public pages, prefixed with `/en` or `/sw` |
| `src/app/(frontend)/globals.css` | Design tokens (colours, radii, shadows) and the image treatment classes |
| `src/components/` | `layout/` (navbar, footer), `sections/` (home blocks), `media/`, `motion/`, `ui/` |
| `src/i18n/` | Locale config and the English / Kiswahili interface dictionaries |
| `src/payload.config.ts`, `src/cms/` | CMS: collections (news, events, projects, timeline, pillars, gallery, press mentions, media, documents, users) and page globals |
| `src/lib/content.ts` | The only data access layer: reads the CMS and maps documents to view models |
| `src/content/seed.ts` | Starter content for the CMS. Anything unverified is marked `[Add verified content]` or `[Sample …]` |
| `public/images/hassan/` | Official photos (graded copies); originals in `assets/originals/` |
| `src/proxy.ts` | Redirects un-prefixed URLs to the visitor's language |
| `docs/screenshots/` | Design previews (desktop and mobile) |

## Brand

Green `#008000` is the dominant colour, with amber `#F5A623` for accents. Every text/background pair passes WCAG AA (see `globals.css`).
