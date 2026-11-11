const path = require("node:path");
const express = require("express");
const compression = require("compression");
const cookieSession = require("cookie-session");
const config = require("./config");
const { createEnv } = require("./render");
const { securityHeaders, csrfToken } = require("./security");
const { store } = require("./store");

function createApp() {
  require("./seed").ensureSeeded();
  require("./supabase").syncFromSupabase(store).catch(() => {});
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", /^\d+$/.test(config.trustProxy) ? Number(config.trustProxy) : config.trustProxy);
  app.set("view engine", "njk");
  createEnv(app);

  app.use(securityHeaders());
  app.use(compression());

  // Static files. CSS/JS/fonts are versioned (?v=hash), uploads have unique names: cache them long.
  const pub = path.join(config.root, "public");
  const long = { maxAge: "365d", immutable: true, index: false };
  for (const dir of ["css", "js", "fonts", "vendor", "uploads"]) app.use(`/${dir}`, express.static(path.join(pub, dir), long));
  app.use(express.static(pub, { maxAge: "7d", index: false }));

  // Read-only JSON API (no cookies, no sessions).
  app.use("/api/v1", require("./routes/api"));

  app.use(express.urlencoded({ extended: true, limit: "300kb", parameterLimit: 2000 }));
  app.use(
    cookieSession({
      name: "ho_session",
      keys: [config.sessionSecret],
      httpOnly: true,
      sameSite: "lax",
      secure: config.isProd,
      maxAge: 8 * 60 * 60 * 1000,
    }),
  );

  // Signed-in staff (if any) for every request. Deleted accounts are signed out.
  app.use((req, res, next) => {
    const uid = req.session?.uid;
    if (uid) {
      const user = store.get("users", uid);
      if (user && user.sessionVersion === req.session.sv) req.user = user;
      else req.session = null;
    }
    res.locals.user = req.user;
    res.locals.preview = Boolean(req.user && req.session?.preview);
    res.locals.csrf = req.user || req.path.startsWith("/admin") ? csrfToken(req) : "";
    res.locals.config = { plausibleDomain: config.plausibleDomain, turnstileSiteKey: config.turnstile.siteKey, siteUrl: config.siteUrl };
    next();
  });

  app.use(require("./routes/seo"));
  app.use("/admin", require("./routes/admin"));
  app.use(require("./routes/public"));

  // 404 and error pages
  app.use((req, res) => res.status(404).render("pages/404.njk", require("./routes/context").baseContext(req, res)));
  app.use((err, req, res, _next) => {
    console.error(err);
    if (res.headersSent) return;
    res.status(err.status || 500).render("pages/error.njk", require("./routes/context").baseContext(req, res));
  });
  return app;
}

let _app = null;
function defaultHandler(req, res) {
  if (!_app) _app = createApp();
  return _app(req, res);
}

defaultHandler.createApp = createApp;

module.exports = defaultHandler;
module.exports.createApp = createApp;
module.exports.default = defaultHandler;
