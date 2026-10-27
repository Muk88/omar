# Hassan Omar: Official Website

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion. Payload CMS 3 will be added in Phase 2.

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000 → redirects to /en
npm run lint
npm run build
```

## Structure

| Path | Purpose |
|---|---|
| `src/app/(frontend)/[locale]/` | Public pages, prefixed with `/en` or `/sw` |
| `src/app/(frontend)/globals.css` | Design tokens (colours, radii, shadows) and the image treatment classes |
| `src/components/` | `layout/` (navbar, footer), `sections/` (home blocks), `media/`, `motion/`, `ui/` |
| `src/i18n/` | Locale config and the English / Kiswahili interface dictionaries |
| `src/lib/content.ts` | The only data access layer. It returns seed data now and will read from the CMS later |
| `src/content/seed.ts` | Seed content. Anything unverified is marked `[Add verified content]` |
| `src/proxy.ts` | Redirects un-prefixed URLs to the visitor's language |
| `scripts/make-placeholders.mjs` | Generates the branded placeholder photos |
| `docs/screenshots/` | Design previews (desktop and mobile) |

## Brand

Green `#008000` is the dominant colour, with amber `#F5A623` for accents. Every text/background pair passes WCAG AA (see `globals.css`).
