const crypto = require("node:crypto");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const config = require("./config");

/** Security headers, including a Content Security Policy. Inline scripts need the per-request nonce. */
function securityHeaders() {
  return [
    (req, res, next) => {
      res.locals.nonce = crypto.randomBytes(16).toString("base64");
      next();
    },
    helmet({
      contentSecurityPolicy: {
        useDefaults: false,
        directives: {
          "default-src": ["'self'"],
          "script-src": [
            "'self'",
            (req, res) => `'nonce-${res.locals.nonce}'`,
            ...(config.plausibleDomain ? ["https://plausible.io"] : []),
            ...(config.turnstile.siteKey ? ["https://challenges.cloudflare.com"] : []),
          ],
          "style-src": ["'self'", "'unsafe-inline'"],
          "img-src": ["'self'", "data:", "https://i.ytimg.com"],
          "font-src": ["'self'"],
          "connect-src": ["'self'", ...(config.plausibleDomain ? ["https://plausible.io"] : [])],
          "frame-src": ["https://www.youtube-nocookie.com", "https://www.openstreetmap.org", "https://challenges.cloudflare.com"],
          "form-action": ["'self'"],
          "frame-ancestors": ["'none'"],
          "object-src": ["'none'"],
          "base-uri": ["'self'"],
          ...(config.isProd ? { "upgrade-insecure-requests": [] } : {}),
        },
      },
      crossOriginEmbedderPolicy: false,
      strictTransportSecurity: config.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    }),
    (req, res, next) => {
      res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(), interest-cohort=()");
      next();
    },
  ];
}

/** CSRF token stored in the signed session; forms send it back as _csrf. */
const csrfToken = (req) => {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(24).toString("base64url");
  return req.session.csrf;
};

const verifyCsrf = (req, res, next) => {
  const sent = req.body?._csrf || req.get("x-csrf-token") || "";
  const expected = req.session?.csrf || "";
  const ok = sent.length === expected.length && expected && crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(expected));
  if (!ok) return res.status(403).render("admin/error.njk", { message: "Your session expired. Go back, reload the page and try again." });
  next();
};

const limiter = (windowMinutes, limit, message) =>
  rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message,
  });

module.exports = {
  securityHeaders,
  csrfToken,
  verifyCsrf,
  loginLimiter: limiter(15, 10, "Too many sign-in attempts. Try again in 15 minutes."),
  contactLimiter: limiter(60, 20, "Too many requests. Try again later."),
};
