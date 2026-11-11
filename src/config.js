const path = require("node:path");
const os = require("node:os");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const root = path.join(__dirname, "..");
const env = process.env;
const isProd = env.NODE_ENV === "production";
const isVercel = Boolean(env.VERCEL || env.NOW_REGION);

if (isProd && !isVercel && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) {
  throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters in production.");
}

const defaultDataDir = isVercel ? path.join(os.tmpdir(), "omar-data") : path.join(root, "data");
const defaultUploadsDir = isVercel ? path.join(os.tmpdir(), "omar-uploads") : path.join(root, "public", "uploads");

module.exports = {
  root,
  isProd,
  isVercel,
  port: Number(env.PORT) || 3000,
  siteUrl: (env.SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  dataDir: env.DATA_DIR ? path.resolve(env.DATA_DIR) : defaultDataDir,
  // His work, Agenda, Contacts, Blog and Gallery: "static" serves content/static/*.json (shipped with the code),
  // "database" serves what editors save in the admin. Everything else always comes from the database.
  contentSource: (env.CONTENT_SOURCE || "static").trim().toLowerCase() === "database" ? "database" : "static",
  staticDir: path.join(root, "content", "static"),
  // Other websites/apps allowed to call /api/v1 from a browser (comma-separated origins). Same-site calls need nothing.
  apiCorsOrigins: (env.API_CORS_ORIGINS || "").split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean),
  uploadsDir: env.UPLOADS_DIR ? path.resolve(env.UPLOADS_DIR) : defaultUploadsDir,
  sessionSecret: env.SESSION_SECRET || (isVercel ? "vercel-session-secret-change-in-env-0123456789" : "dev-only-session-secret-change-me-0123456789"),
  trustProxy: env.TRUST_PROXY ?? "1",
  supabase: {
    url: (env.SUPABASE_URL || "").replace(/\/$/, ""),
    anonKey: env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || "",
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY || env.SUPABASE_SECRET_KEY || "",
  },
  smtp: {
    host: env.SMTP_HOST || "",
    port: Number(env.SMTP_PORT) || 465,
    secure: (env.SMTP_SECURE ?? "true") !== "false",
    user: env.SMTP_USER || "",
    pass: env.SMTP_PASS || "",
    from: env.MAIL_FROM || env.SMTP_USER || "",
  },
  contactTo: env.CONTACT_TO_EMAIL || "",
  mediaTo: env.MEDIA_TO_EMAIL || "",
  turnstile: { siteKey: env.TURNSTILE_SITE_KEY || "", secret: env.TURNSTILE_SECRET_KEY || "" },
  plausibleDomain: env.PLAUSIBLE_DOMAIN || "",
};
