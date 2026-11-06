const express = require("express");
const { rateLimit } = require("express-rate-limit");
const config = require("../config");
const content = require("../content");
const sources = require("../sources");

/**
 * Read-only JSON API: /api/v1/…
 *
 * Serves the same content as the website for His work (offices), Agenda, Contacts, Blog and Gallery.
 * Each response says where it came from (meta.source: "static" or "database"), so the switch from the
 * static files to the database can be checked from outside. Only published content is returned.
 *
 * Query `?locale=en|sw` (default en). Lists take `?limit=` (1–50, default 12) and `?page=` (from 1).
 */
const router = express.Router();
const LOCALES = ["en", "sw"];

router.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    handler: (req, res) => res.status(429).json({ error: { code: "rate_limited", message: "Too many requests. Try again in a minute." } }),
  }),
);

// Browsers on other sites may call the API only from origins listed in API_CORS_ORIGINS.
router.use((req, res, next) => {
  const origin = req.get("origin");
  if (origin && config.apiCorsOrigins.includes(origin.replace(/\/$/, ""))) {
    res.set({ "Access-Control-Allow-Origin": origin, Vary: "Origin", "Access-Control-Allow-Methods": "GET, OPTIONS" });
  }
  if (req.method === "OPTIONS") return res.sendStatus(204);
  if (req.method !== "GET" && req.method !== "HEAD") return fail(res, 405, "method_not_allowed", "The API is read-only.");
  res.set("Cache-Control", "public, max-age=60");
  next();
});

const fail = (res, status, code, message) => res.status(status).json({ error: { code, message } });

const localeOf = (req) => (LOCALES.includes(req.query.locale) ? req.query.locale : "en");

/** Absolute URLs for images so apps on other domains can show them. */
const abs = (url) => (url && url.startsWith("/") ? config.siteUrl + url : url || "");
const image = (img) =>
  img && {
    src: abs(img.src),
    alt: img.alt,
    width: img.width,
    height: img.height,
    variants: (img.variants || []).map((v) => ({ src: abs(v.src), width: v.w })),
    shareImage: abs(img.og),
  };

const send = (res, section, locale, data, extra = {}) =>
  res.json({ data, meta: { section, source: sources.sourceOf(section), locale, ...extra } });

/** ?limit & ?page over an already-filtered list. */
function paginate(req, list) {
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const pages = Math.max(1, Math.ceil(list.length / limit));
  return { items: list.slice((page - 1) * limit, page * limit), pagination: { page, limit, total: list.length, pages } };
}

const slugParam = (req) => (/^[\w-]{1,100}$/.test(req.params.slug) ? req.params.slug : "");

// ---------- shapes ----------

const officeSummary = (o) => ({
  slug: o.slug,
  navLabel: o.navLabel,
  title: o.title,
  organisation: o.organisation,
  period: o.period,
  status: o.status,
  intro: o.intro,
  image: image(o.image),
});

const postSummary = (p) => ({
  slug: p.slug,
  title: p.title,
  excerpt: p.excerpt,
  category: p.category,
  office: p.office,
  tags: p.tags,
  date: p.date,
  image: image(p.image),
});

const galleryItem = (g) => ({
  id: g.id,
  type: g.type,
  caption: g.caption,
  album: g.album,
  image: g.type === "photo" ? image(g.image) : undefined,
  youtubeId: g.type === "video" ? g.youtubeId : undefined,
});

// ---------- routes ----------

router.get("/", (req, res) => {
  res.json({
    data: {
      endpoints: [
        "GET /api/v1/offices",
        "GET /api/v1/offices/:slug",
        "GET /api/v1/agenda",
        "GET /api/v1/contact",
        "GET /api/v1/posts",
        "GET /api/v1/posts/:slug",
        "GET /api/v1/gallery",
      ],
      sources: Object.fromEntries(Object.keys(sources.SECTIONS).map((k) => [k, sources.sourceOf(k)])),
    },
    meta: { version: "v1", mode: sources.getMode() },
  });
});

// His work
router.get("/offices", (req, res) => {
  const locale = localeOf(req);
  send(res, "offices", locale, content.getOffices(locale).map(officeSummary));
});

router.get("/offices/:slug", (req, res) => {
  const locale = localeOf(req);
  const office = slugParam(req) && content.getOffice(locale, slugParam(req));
  if (!office) return fail(res, 404, "not_found", "No office with that slug.");
  send(res, "offices", locale, {
    ...officeSummary(office),
    photo: image(office.photo),
    body: office.body,
    impact: office.impact,
    quote: office.quote,
    agendaTitle: office.agendaTitle,
    agenda: office.agenda,
    posts: content.getPosts(locale, { office: office.slug, limit: 6 }).map(postSummary),
    gallery: content.getGallery(locale, office.slug).map(galleryItem),
  });
});

// Agenda
router.get("/agenda", (req, res) => {
  const locale = localeOf(req);
  const featured = req.query.featured === "1" || req.query.featured === "true";
  send(
    res,
    "agenda",
    locale,
    content.getPillars(locale, featured).map((p) => ({ slug: p.slug, title: p.title, summary: p.summary, body: p.body, icon: p.icon })),
  );
});

// Contacts
router.get("/contact", (req, res) => {
  const locale = localeOf(req);
  const s = content.getSite(locale);
  send(res, "contact", locale, {
    address: s.address,
    phone: s.phone,
    email: s.email,
    whatsapp: s.whatsapp,
    socials: s.socials.map((x) => ({ platform: x.platform, url: x.url, handle: x.handle || "" })),
    mapEmbedUrl: s.mapEmbedUrl,
    contactForm: `${config.siteUrl}/${locale}/contact`,
  });
});

// Blog
router.get("/posts", (req, res) => {
  const locale = localeOf(req);
  const office = typeof req.query.office === "string" ? req.query.office : undefined;
  const category = typeof req.query.category === "string" ? req.query.category : undefined;
  const { items, pagination } = paginate(req, content.getPosts(locale, { office, category }));
  send(res, "blog", locale, items.map(postSummary), { pagination });
});

router.get("/posts/:slug", (req, res) => {
  const locale = localeOf(req);
  const post = slugParam(req) && content.getPost(locale, slugParam(req), false);
  if (!post) return fail(res, 404, "not_found", "No published post with that slug.");
  send(res, "blog", locale, { ...postSummary(post), content: post.content, updatedAt: post.updatedAt });
});

// Gallery
router.get("/gallery", (req, res) => {
  const locale = localeOf(req);
  const office = typeof req.query.office === "string" ? req.query.office : undefined;
  const type = ["photo", "video"].includes(req.query.type) ? req.query.type : undefined;
  const list = content
    .getGallery(locale, office)
    .filter((g) => (!type || g.type === type) && (g.type === "photo" ? g.image : g.youtubeId));
  const { items, pagination } = paginate(req, list);
  send(res, "gallery", locale, items.map(galleryItem), { pagination });
});

router.use((req, res) => fail(res, 404, "not_found", "Unknown API endpoint. See GET /api/v1 for the list."));
// eslint-disable-next-line no-unused-vars
router.use((err, req, res, _next) => {
  console.error(err);
  fail(res, 500, "server_error", "Something went wrong.");
});

module.exports = router;
