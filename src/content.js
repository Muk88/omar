const { store } = require("./store");
const { tr } = require("./i18n");
const { toImage } = require("./media");

/**
 * Read-side content layer: turns stored documents into localized view models for templates.
 * `preview` (signed-in staff in preview mode) also shows drafts and scheduled items.
 */

const isLive = (doc, preview) =>
  preview || (doc.status === "published" && (!doc.publishAt || new Date(doc.publishAt) <= new Date()));

const mediaById = () => new Map(store.all("media").map((m) => [m.id, m]));
const docsById = () => new Map(store.all("documents").map((d) => [d.id, d]));

const img = (media, id, locale) => (id ? toImage(media.get(id), locale) : undefined);
const docRef = (docs, id, locale) => {
  const d = id && docs.get(id);
  return d ? { url: d.src, title: tr(d.title, locale) } : undefined;
};

const youtubeId = (url) => /(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/.exec(url || "")?.[1] || "";

const pages = () => store.getDoc("pages");

// ---------- singletons ----------

function getSite(locale) {
  const s = pages().site || {};
  const docs = docsById();
  return {
    phone: s.phone || "",
    email: s.email || "",
    mediaEmail: s.mediaEmail || "",
    address: tr(s.address, locale),
    mapEmbedUrl: s.mapEmbedUrl || "",
    whatsapp: (s.whatsapp || "").replace(/\D/g, ""),
    socials: (s.socials || []).filter((x) => x.platform && x.url),
    publishedBy: tr(s.publishedBy, locale),
    partyUrl: s.partyUrl || "",
    profilePdf: docRef(docs, s.profilePdf, locale),
    manifestoPdf: docRef(docs, s.manifestoPdf, locale),
    pressKit: docRef(docs, s.pressKit, locale),
  };
}

function getHome(locale) {
  const h = pages().home || {};
  const media = mediaById();
  const portrait = img(media, h.portrait, locale);
  return {
    hero: {
      eyebrow: tr(h.eyebrow, locale),
      name: "Hassan Omar Hassan",
      tagline: tr(h.tagline, locale),
      intro: tr(h.intro, locale),
      portrait: portrait && { ...portrait, blur: "" }, // transparent cut-out: no blur box
    },
    about: { heading: tr(h.aboutHeading, locale), body: tr(h.aboutBody, locale), image: img(media, h.aboutImage, locale) },
    keyNumbers: (h.keyNumbers || []).map((k) => ({ value: Number(k.value) || 0, prefix: k.prefix || "", suffix: k.suffix || "", label: tr(k.label, locale) })),
    featuredVideo: { youtubeId: youtubeId(h.youtubeUrl), title: tr(h.videoTitle, locale) },
    videoThumb: img(media, h.videoThumb, locale),
  };
}

function getAbout(locale) {
  const a = pages().about || {};
  const media = mediaById();
  return {
    intro: tr(a.intro, locale),
    portrait: img(media, a.portrait, locale),
    biography: tr(a.biography, locale),
    values: (a.values || []).map((v) => ({ title: tr(v.title, locale), text: tr(v.text, locale) })),
    personalStory: tr(a.personalStory, locale),
    storyImage: img(media, a.storyImage, locale),
  };
}

function getParty(locale) {
  const p = pages().party || {};
  return {
    intro: tr(p.intro, locale),
    image: img(mediaById(), p.image, locale),
    role: tr(p.role, locale),
    agenda: (p.agenda || []).map((a) => ({ title: tr(a.title, locale), text: tr(a.text, locale) })),
  };
}

function getLegal(locale) {
  const l = pages().legal || {};
  return { lastUpdated: l.lastUpdated || "", privacy: tr(l.privacy, locale), terms: tr(l.terms, locale), cookies: tr(l.cookies, locale) };
}

// ---------- collections ----------

const mapPost = (p, locale, media) => ({
  id: p.id,
  slug: p.slug,
  title: tr(p.title, locale),
  excerpt: tr(p.excerpt, locale),
  content: tr(p.content, locale),
  category: p.category || "news",
  tags: p.tags || [],
  date: p.publishAt || p.createdAt,
  featured: Boolean(p.featured),
  image: img(media, p.coverImage, locale),
  draft: p.status !== "published",
  updatedAt: p.updatedAt,
});

function getPosts(locale, { preview = false, featured = false, category, limit = 100 } = {}) {
  const media = mediaById();
  return store
    .all("posts")
    .filter((p) => isLive(p, preview) && (!featured || p.featured) && (!category || p.category === category))
    .map((p) => mapPost(p, locale, media))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit);
}

const getPost = (locale, slug, preview) => {
  const p = store.findBy("posts", "slug", slug);
  return p && isLive(p, preview) ? mapPost(p, locale, mediaById()) : undefined;
};

const mapEvent = (e, locale, media) => ({
  id: e.id,
  slug: e.slug,
  title: tr(e.title, locale),
  summary: tr(e.summary, locale),
  description: tr(e.description, locale),
  date: e.startDate,
  endDate: e.endDate || "",
  venue: e.venue || "",
  location: [e.venue, e.town].filter(Boolean).join(", "),
  mapUrl: e.mapUrl || "",
  scope: e.scope || "mombasa",
  image: img(media, e.image, locale),
  updatedAt: e.updatedAt,
});

function getEvents(locale, { when = "all", preview = false, limit = 100 } = {}) {
  const now = new Date().toISOString();
  const media = mediaById();
  const list = store
    .all("events")
    .filter((e) => isLive(e, preview) && e.startDate)
    .filter((e) => (when === "upcoming" ? e.startDate >= now : when === "past" ? e.startDate < now : true))
    .map((e) => mapEvent(e, locale, media))
    .sort((a, b) => (when === "past" ? (a.date < b.date ? 1 : -1) : a.date < b.date ? -1 : 1));
  return list.slice(0, limit);
}

const getEvent = (locale, slug, preview) => {
  const e = store.findBy("events", "slug", slug);
  return e && isLive(e, preview) ? mapEvent(e, locale, mediaById()) : undefined;
};

const mapProject = (p, locale, media) => ({
  id: p.id,
  slug: p.slug,
  title: tr(p.title, locale),
  summary: tr(p.summary, locale),
  goal: tr(p.goal, locale),
  impact: tr(p.impact, locale),
  location: p.location || "",
  category: p.category || "community",
  stage: p.stage || "ongoing",
  image: img(media, p.coverImage, locale),
  gallery: (p.gallery || []).map((id) => img(media, id, locale)).filter(Boolean),
  updatedAt: p.updatedAt,
});

function getProjects(locale, preview = false) {
  const media = mediaById();
  return store
    .all("projects")
    .filter((p) => isLive(p, preview))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((p) => mapProject(p, locale, media));
}

const getProject = (locale, slug, preview) => {
  const p = store.findBy("projects", "slug", slug);
  return p && isLive(p, preview) ? mapProject(p, locale, mediaById()) : undefined;
};

const byOrder = (a, b) => (Number(a.order) || 0) - (Number(b.order) || 0);

function getPillars(locale, featuredOnly = false) {
  return store
    .all("pillars")
    .filter((p) => !featuredOnly || p.featured)
    .sort(byOrder)
    .map((p) => ({ slug: p.slug, title: tr(p.title, locale), summary: tr(p.summary, locale), body: tr(p.body, locale), icon: p.icon || "briefcase" }));
}

function getTimeline(locale) {
  const media = mediaById();
  return store
    .all("timeline")
    .sort(byOrder)
    .map((t) => ({
      id: t.id,
      title: tr(t.title, locale),
      period: t.period || "",
      role: t.role || "",
      description: tr(t.description, locale),
      highlights: (t.highlights || []).map((h) => tr(h, locale)).filter(Boolean),
      image: img(media, t.image, locale),
    }));
}

function getGallery(locale) {
  const media = mediaById();
  return store
    .all("gallery")
    .sort((a, b) => ((a.date || a.createdAt) < (b.date || b.createdAt) ? 1 : -1))
    .map((g) => ({ id: g.id, type: g.type, image: img(media, g.image, locale), youtubeId: youtubeId(g.youtubeUrl), caption: tr(g.caption, locale), album: g.album || "" }));
}

const getPressLinks = () => store.all("pressLinks").sort((a, b) => ((a.date || "") < (b.date || "") ? 1 : -1));

module.exports = {
  isLive,
  youtubeId,
  getSite,
  getHome,
  getAbout,
  getParty,
  getLegal,
  getPosts,
  getPost,
  getEvents,
  getEvent,
  getProjects,
  getProject,
  getPillars,
  getTimeline,
  getGallery,
  getPressLinks,
};
