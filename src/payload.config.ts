import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { postgresAdapter } from "@payloadcms/db-postgres";
import sharp from "sharp";
import { Users } from "./cms/collections/Users";
import { Media } from "./cms/collections/Media";
import { Documents } from "./cms/collections/Documents";
import { Posts } from "./cms/collections/Posts";
import { Events } from "./cms/collections/Events";
import { Projects } from "./cms/collections/Projects";
import { Timeline } from "./cms/collections/Timeline";
import { VisionPillars } from "./cms/collections/VisionPillars";
import { Gallery } from "./cms/collections/Gallery";
import { PressLinks } from "./cms/collections/PressLinks";
import { SiteSettings } from "./cms/globals/SiteSettings";
import { HomePage } from "./cms/globals/HomePage";
import { AboutPage } from "./cms/globals/AboutPage";
import { PartyPage } from "./cms/globals/PartyPage";
import { LegalPages } from "./cms/globals/LegalPages";
import { Messages } from "./cms/collections/Messages";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const databaseUri = process.env.DATABASE_URI || "file:./data/omar.db";

// SQLite for local development, Postgres in production (DATABASE_URI=postgres://…).
const db = databaseUri.startsWith("postgres")
  ? postgresAdapter({ pool: { connectionString: databaseUri } })
  : sqliteAdapter({ client: { url: databaseUri }, push: true });

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET || "dev-only-secret-change-me",
  serverURL: process.env.NEXT_PUBLIC_SITE_URL,
  admin: {
    user: Users.slug,
    avatar: "default", // no Gravatar requests (privacy)
    meta: { titleSuffix: " · Hassan Omar admin" },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      graphics: { Logo: "/cms/components/AdminBrand#AdminLogo", Icon: "/cms/components/AdminBrand#AdminIcon" },
      beforeDashboard: ["/cms/components/AdminBrand#AdminWelcome"],
    },
  },
  collections: [Posts, Events, Projects, Timeline, VisionPillars, PressLinks, Messages, Media, Gallery, Documents, Users],
  globals: [HomePage, AboutPage, PartyPage, LegalPages, SiteSettings],
  localization: {
    locales: [
      { code: "en", label: "English" },
      { code: "sw", label: "Kiswahili" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  editor: lexicalEditor(),
  db,
  sharp,
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  graphQL: { disable: true },
  // Runs scheduled publishing. Long-running servers poll every minute; on Vercel a cron calls
  // /api/payload-jobs/run with "Authorization: Bearer $CRON_SECRET" instead (see docs/DEPLOY.md).
  jobs: {
    autoRun: [{ cron: "* * * * *", queue: "default" }],
    shouldAutoRun: () => !process.env.VERCEL,
    access: {
      run: ({ req }) => Boolean(req.user) || (Boolean(process.env.CRON_SECRET) && req.headers.get("authorization") === `Bearer ${process.env.CRON_SECRET}`),
    },
  },
});
