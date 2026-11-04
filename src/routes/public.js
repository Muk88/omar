const express = require("express");
const content = require("../content");
const { isLocale, detectLocale, locales } = require("../i18n");
const { baseContext } = require("./context");
const contact = require("../contact");
const { contactLimiter } = require("../security");
const seo = require("../seo");

const router = express.Router();

// Staff (and preview mode) must never get cached pages; visitors revalidate via ETag.
router.use((req, res, next) => {
  res.set("Cache-Control", req.user ? "private, no-store" : "no-cache");
  next();
});

router.get("/", (req, res) => res.redirect(302, `/${detectLocale(req)}`));

/** Validates the :locale segment for every localized route. */
router.param("locale", (req, res, next, locale) => (isLocale(locale) ? next() : next("route")));

const page = (view, load) => async (req, res, next) => {
  const ctx = baseContext(req, res);
  const data = await load(ctx, req, res);
  if (data === null) return next(); // → 404
  res.render(view, { ...ctx, ...data });
};

router.get(
  "/:locale",
  page("pages/home.njk", ({ locale, preview, site }) => {
    // Home shows events whether past or upcoming: upcoming first, then the most recent.
    const upcoming = content.getEvents(locale, { when: "upcoming", preview, limit: 3 });
    const past = content.getEvents(locale, { when: "past", preview, limit: 3 });
    return {
      meta: { jsonld: [seo.person(site, content.getHome(locale).hero.slides[0]?.image)] },
      home: content.getHome(locale),
      posts: content.getPosts(locale, { preview, featured: true, limit: 3 }),
      events: [...upcoming, ...past].slice(0, 3),
      nextEvent: upcoming[0],
      pillars: content.getPillars(locale, true),
      isHome: true,
    };
  }),
);

router.get(
  "/:locale/about",
  page("pages/about.njk", ({ locale, t, site }) => {
    const about = content.getAbout(locale);
    return {
      about,
      timeline: content.getTimeline(locale),
      meta: { title: t.nav.about, description: about.intro, image: seo.shareImage(about.portrait), jsonld: [seo.person(site, about.portrait)] },
    };
  }),
);

// Old addresses → new ones (permanent redirects keep shared links and search results working).
const moved = { work: "/about#journey", vision: "/agenda", uda: "/secretary-general", news: "/blog", media: "/gallery" };
router.get(/^\/(en|sw)\/(work|vision|uda|news|media)(?:\/([\w-]+))?\/?$/, (req, res) => {
  const [locale, old, slug] = [req.params[0], req.params[1], req.params[2]];
  res.redirect(301, `/${locale}${moved[old]}${slug && old === "news" ? `/${slug}` : ""}`);
});

router.get(
  "/:locale/projects",
  page("pages/projects.njk", ({ locale, preview, t }) => ({ projects: content.getProjects(locale, preview), meta: { title: t.pages.projects.title, description: t.pages.projects.intro } })),
);

router.get(
  "/:locale/projects/:slug",
  page("pages/project.njk", ({ locale, preview }, req) => {
    const project = content.getProject(locale, req.params.slug, preview);
    return project ? { project, meta: { title: project.title, description: project.summary, image: seo.shareImage(project.image) } } : null;
  }),
);

router.get("/:locale/agenda", page("pages/vision.njk", ({ locale, t }) => ({ pillars: content.getPillars(locale), meta: { title: t.pages.vision.title, description: t.pages.vision.intro } })));

router.get(
  "/:locale/blog",
  page("pages/news.njk", ({ locale, preview, t }) => ({ posts: content.getPosts(locale, { preview }), meta: { title: t.pages.news.title, description: t.pages.news.intro } })),
);

router.get(
  "/:locale/blog/:slug",
  page("pages/article.njk", ({ locale, preview }, req) => {
    const post = content.getPost(locale, req.params.slug, preview);
    if (!post) return null;
    const related = content.getPosts(locale, { preview, limit: 4 }).filter((p) => p.slug !== post.slug).slice(0, 3);
    return {
      post,
      related,
      meta: { title: post.title, description: post.excerpt, image: seo.shareImage(post.image), imageAlt: post.image?.alt, type: "article", jsonld: [seo.article(post, locale)], noindex: post.draft },
    };
  }),
);

router.get(
  "/:locale/gallery",
  page("pages/media.njk", ({ locale, t }) => {
    const gallery = content.getGallery(locale);
    return {
      meta: { title: t.pages.media.eyebrow, description: t.pages.media.intro },
      photos: gallery.filter((g) => g.type === "photo" && g.image),
      videos: gallery.filter((g) => g.type === "video" && g.youtubeId),
      press: content.getPressLinks(),
    };
  }),
);

router.get(
  "/:locale/events",
  page("pages/events.njk", ({ locale, preview, t }) => {
    const upcoming = content.getEvents(locale, { when: "upcoming", preview });
    const past = content.getEvents(locale, { when: "past", preview });
    return {
      upcoming,
      past,
      initialMonth: (upcoming[0]?.date || new Date().toISOString()).slice(0, 7),
      meta: { title: t.pages.events.title, description: t.pages.events.intro, jsonld: upcoming.slice(0, 10).map((e) => seo.event(e, locale)) },
    };
  }),
);

router.get(
  "/:locale/events/:slug",
  page("pages/event.njk", ({ locale, preview }, req) => {
    const event = content.getEvent(locale, req.params.slug, preview);
    return event ? { event, meta: { title: event.title, description: event.summary, image: seo.shareImage(event.image), jsonld: [seo.event(event, locale)] } } : null;
  }),
);

/** Add-to-calendar file for one event. */
router.get("/:locale/events/:slug/calendar.ics", (req, res, next) => {
  const e = content.getEvent(req.params.locale, req.params.slug, res.locals.preview);
  if (!e || !e.date) return next();
  const stamp = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = e.endDate || new Date(new Date(e.date).getTime() + 2 * 3600_000).toISOString();
  const text = (v) => String(v).replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, "\\n");
  const url = `${require("../config").siteUrl}/${req.params.locale}/events/${e.slug}`;
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hassan Omar//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.id}@hassanomar`,
    `DTSTAMP:${stamp(e.updatedAt || e.date)}`,
    `DTSTART:${stamp(e.date)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(e.title)}`,
    `LOCATION:${text(e.location)}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  res.set("Content-Type", "text/calendar; charset=utf-8");
  res.set("Content-Disposition", `attachment; filename="${e.slug}.ics"`);
  res.send(ics);
});

router.get(
  "/:locale/legal/:page",
  page("pages/legal.njk", ({ locale, t }, req) => {
    const key = req.params.page;
    if (!["privacy", "terms", "cookies"].includes(key)) return null;
    return { legalKey: key, legal: content.getLegal(locale), meta: { title: t.footer[key] } };
  }),
);

router.get(
  "/:locale/contact",
  page("pages/contact.njk", ({ t }, req) => ({ form: contact.emptyForm(req), sent: req.query.sent === "1", meta: { title: t.pages.contact.eyebrow, description: t.pages.contact.intro } })),
);
router.post("/:locale/contact", contactLimiter, contact.handle);

/** One page per office held (Secretary General, EALA, Senator, Human Rights…). Must stay last. */
router.get(
  "/:locale/:office",
  page("pages/office.njk", ({ locale, preview }, req) => {
    const office = content.getOffice(locale, req.params.office);
    if (!office) return null;
    const slug = office.slug;
    return {
      office,
      posts: content.getPosts(locale, { preview, office: slug, limit: 6 }),
      upcoming: content.getEvents(locale, { when: "upcoming", preview, office: slug }),
      past: content.getEvents(locale, { when: "past", preview, office: slug, limit: 6 }),
      projects: content.getProjects(locale, preview, slug),
      photos: content.getGallery(locale, slug).filter((g) => g.type === "photo" && g.image),
      meta: { title: office.title, description: office.intro, image: seo.shareImage(office.image) },
    };
  }),
);

// Un-prefixed links like /about → /en/about (language from cookie / browser).
router.get(/^\/(?!en(?:\/|$)|sw(?:\/|$))[\w-]+(?:\/[\w-]+)*\/?$/, (req, res, next) => {
  const first = req.path.split("/")[1];
  if (["admin", "uploads", "images"].includes(first)) return next();
  res.redirect(302, `/${detectLocale(req)}${req.path.replace(/\/$/, "")}`);
});

module.exports = router;
module.exports.locales = locales;
