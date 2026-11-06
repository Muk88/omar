const path = require("node:path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const root = path.join(__dirname, "..");
const env = process.env;
const isProd = env.NODE_ENV === "production";

if (isProd && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) {
  throw new Error("SESSION_SECRET must be set to a random string of at least 32 characters in production.");
}

module.exports = {
  root,
  isProd,
  port: Number(env.PORT) || 3000,
  siteUrl: (env.SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  dataDir: env.DATA_DIR ? path.resolve(env.DATA_DIR) : path.join(root, "data"),
  // His work, Agenda, Contacts, Blog and Gallery: "static" serves content/static/*.json (shipped with the code),
  // "database" serves what editors save in the admin. Everything else always comes from the database.
  contentSource: (env.CONTENT_SOURCE || "static").trim().toLowerCase() === "database" ? "database" : "static",
  staticDir: path.join(root, "content", "static"),
  // Other websites/apps allowed to call /api/v1 from a browser (comma-separated origins). Same-site calls need nothing.
  apiCorsOrigins: (env.API_CORS_ORIGINS || "").split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean),
  uploadsDir: path.join(root, "public", "uploads"),
  sessionSecret: env.SESSION_SECRET || "dev-only-session-secret-change-me-0123456789",
  trustProxy: env.TRUST_PROXY ?? "1",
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
