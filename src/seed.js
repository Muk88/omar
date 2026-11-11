const path = require("node:path");
const config = require("./config");
const { store } = require("./store");
const s = require("../seed/content");

const L = (en) => ({ en, sw: "" }); // localized field; Kiswahili falls back to English until translated
const html = (paragraphs = []) => paragraphs.map((p) => (p.startsWith("## ") ? `<h2>${esc(p.slice(3))}</h2>` : `<p>${esc(p)}</p>`)).join("");
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slugify = (v) =>
  v
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
const uniqueSlug = (title, taken) => {
  const base = slugify(title);
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  taken.add(slug);
  return slug;
};

const isEmpty = () => !store.getDoc("pages").site;

/** Replaces all content (keeps users and messages) with the starter content. `target` defaults to the database. */
function seed(target = store) {
  let manifest = {};
  try {
    manifest = require("./manifest.json");
  } catch {
    try {
      manifest = require("../seed/manifest.json");
    } catch {
      try {
        manifest = require(path.join(config.root, "public/images/hassan/manifest.json"));
      } catch (err) {
        console.warn("[seed] Photo manifest could not be loaded:", err.message);
      }
    }
  }
  const photoIds = {};
  const media = Object.entries(s.seedPhotos).map(([key, { file, alt }]) => {
    const id = `seed-${key}`;
    photoIds[key] = id;
    return { id, ...(manifest[file] || {}), alt: L(alt), caption: L(""), credit: "", createdAt: new Date().toISOString() };
  });
  target.write("media", media);
  target.write("documents", []);

  target.setDoc("pages", {
    site: { ...s.seedSettings, address: L(s.seedSettings.address), publishedBy: L(s.seedSettings.publishedBy), mapEmbedUrl: "", profilePdf: "", manifestoPdf: "", pressKit: "",
      headerAgenda: photoIds.publicRally, headerBlog: photoIds.pressBriefing, headerGallery: photoIds.podium,
      headerEvents: photoIds.publicRally, headerProjects: photoIds.meeting, headerContact: photoIds.address },
    home: {
      slides: s.seedSlides.map((sl) => ({
        image: photoIds[sl.image],
        office: sl.office,
        role: L(sl.role),
        period: L(sl.period),
        year: sl.year,
        quote: L(sl.quote),
        isQuote: sl.isQuote,
        source: L(sl.source),
      })),
      videoThumb: photoIds.rally,
      aboutHeading: L(s.seedHome.aboutHeading),
      aboutBody: L(s.seedHome.aboutBody),
      aboutImage: photoIds.rallyPortrait,
      keyNumbers: s.seedHome.keyNumbers.map((k) => ({ value: k.value, prefix: "", suffix: "", label: L(k.label) })),
      youtubeUrl: "",
      videoTitle: L(s.seedHome.videoTitle),
    },
    about: {
      intro: L(s.seedAbout.intro),
      portrait: photoIds.rallyPortrait,
      biography: L(html(s.seedAbout.biography)),
      values: (s.seedAbout.values || []).map((v) => ({ title: L(v.title), text: L(v.text) })),
      personalStory: L(html(s.seedAbout.personalStory)),
      storyImage: photoIds.seated,
    },
    legal: { lastUpdated: new Date().toISOString().slice(0, 10), privacy: L(html(s.seedLegal.privacy)), terms: L(html(s.seedLegal.terms)), cookies: L(html(s.seedLegal.cookies)) },
  });

  const now = new Date().toISOString();
  const stamp = (doc) => ({ id: require("./store").Store.id(), ...doc, createdAt: now, updatedAt: now });
  target.write(
    "offices",
    s.seedOffices.map((o, i) =>
      stamp({
        slug: o.slug,
        navLabel: L(o.navLabel),
        title: L(o.title),
        organisation: L(o.organisation),
        period: L(o.period),
        status: o.status,
        image: photoIds[o.image] || "",
        photo: photoIds[o.photo] || "",
        intro: L(o.intro),
        body: L(html(o.body)),
        impact: (o.impact || []).map((a) => ({ title: L(a.title), text: L(a.text) })),
        quote: L(o.quote),
        quoteSource: L(o.quoteSource),
        agendaTitle: L(o.agendaTitle),
        agenda: (o.agenda || []).map((a) => ({ title: L(a.title), text: L(a.text) })),
        order: i + 1,
      }),
    ),
  );
  let taken = new Set();
  target.write(
    "pillars",
    s.seedPillars.map((p) => stamp({ title: L(p.title), slug: uniqueSlug(p.title, taken), summary: L(p.summary), body: L(""), icon: p.icon, order: p.order, featured: p.featured })),
  );
  target.write(
    "timeline",
    s.seedTimeline.map((t) =>
      stamp({ title: L(t.title), period: t.period, role: t.role, description: L(t.description), highlights: (t.highlights || []).map(L), image: "", order: t.order }),
    ),
  );
  taken = new Set();
  target.write(
    "posts",
    s.seedPosts.map((p) =>
      stamp({
        title: L(p.title),
        slug: uniqueSlug(p.title, taken),
        excerpt: L(p.excerpt),
        content: L(html(p.content)),
        coverImage: photoIds[p.image],
        category: p.category,
        office: p.office || "",
        tags: p.tags || [],
        featured: p.featured,
        status: "published",
        publishAt: p.publishedAt,
      }),
    ),
  );
  taken = new Set();
  target.write(
    "events",
    s.seedEvents.map((e) =>
      stamp({
        title: L(e.title),
        slug: uniqueSlug(e.title, taken),
        summary: L(e.summary),
        description: L(html(e.description)),
        image: "",
        gallery: [],
        office: e.office || "",
        startDate: e.startDate,
        endDate: "",
        venue: e.venue,
        town: e.town,
        mapUrl: "",
        scope: e.scope,
        status: "published",
        publishAt: "",
      }),
    ),
  );
  taken = new Set();
  target.write(
    "projects",
    s.seedProjects.map((p) =>
      stamp({
        title: L(p.title),
        slug: uniqueSlug(p.title, taken),
        summary: L(p.summary),
        goal: L(p.goal),
        location: p.location,
        impact: L(html(p.impact)),
        coverImage: photoIds[p.image],
        gallery: [],
        category: p.category,
        office: p.office || "",
        stage: p.stage,
        status: "published",
        publishAt: "",
      }),
    ),
  );
  target.write(
    "gallery",
    s.seedGallery.map((g) => stamp({ type: "photo", image: photoIds[g.image], youtubeUrl: "", caption: L(g.caption), album: g.album, office: g.office || "", date: "" })),
  );
  target.write("pressLinks", (s.seedPress || []).map((p) => stamp(p)));
}

/** First start on a new server: load the starter content so the site is never blank. */
function ensureSeeded() {
  if (isEmpty()) {
    seed();
    console.log("[seed] Starter content created in", config.dataDir);
  }
}

module.exports = { seed, ensureSeeded, slugify, uniqueSlug };
