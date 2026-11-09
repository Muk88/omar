/**
 * Writes supabase/seed.sql: INSERT statements for the Supabase tables in supabase/schema.sql.
 *
 *   npm run sql:export                  from the starter content in seed/content.js
 *   npm run sql:export -- --from-data   from what is in the database now (DATA_DIR)
 *
 * Covers all content (media, offices, agenda, blog, gallery, events, projects, timeline, press links,
 * site settings, home, about, legal). Messages and admin accounts are private and are not exported.
 * Run it in Supabase after schema.sql, on an empty database: existing ids are left untouched.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const config = require("../src/config");
const { Store, store } = require("../src/store");
const { seed } = require("../src/seed");

const fromData = process.argv.includes("--from-data");
let source = store;
let tmp = "";
if (!fromData) {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ho-sql-"));
  source = new Store(tmp);
  seed(source);
}

// ---------- SQL literals ----------
const q = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const json = (v) => `${q(JSON.stringify(v ?? null))}::jsonb`;
const l10n = (v) => json(typeof v === "string" ? { en: v, sw: "" } : { en: v?.en ?? "", sw: v?.sw ?? "" });
const bool = (v) => (v ? "true" : "false");
const int = (v) => (Number.isFinite(Number(v)) && v !== "" && v !== null && v !== undefined ? String(Math.trunc(Number(v))) : "null");
const ts = (v) => (v ? `${q(v)}::timestamptz` : "null");
const date = (v) => (v ? `${q(String(v).slice(0, 10))}::date` : "null");
const arr = (list) => (list?.length ? `array[${list.map(q).join(", ")}]::text[]` : "'{}'::text[]");

// Starter content gets stable ids and fixed timestamps (small diffs); real data keeps its own.
const STAMP = "2026-01-01T00:00:00.000Z";
const stable = (list, prefix) => (fromData ? list : list.map((d, i) => ({ ...d, id: d.slug || `${prefix}-${i + 1}` })));
const created = (d) => ts(fromData ? d.createdAt : STAMP);

const media = source.all("media");
const mediaIds = new Set(media.map((m) => m.id));
const ref = (id) => (id && mediaIds.has(id) ? q(id) : "null");
const documents = source.all("documents");
const docIds = new Set(documents.map((d) => d.id));
const docRef = (id) => (id && docIds.has(id) ? q(id) : "null");
const offices = stable(source.all("offices"), "office");
const officeSlugs = new Set(offices.map((o) => o.slug));
const officeRef = (slug) => (slug && officeSlugs.has(slug) ? q(slug) : "null");
const groups = (list, keys) => (list || []).map((item) => Object.fromEntries(keys.map((k) => [k, typeof item[k] === "object" ? item[k] : item[k]])));

const out = [];
const insert = (table, cols, rows) => {
  if (!rows.length) return;
  out.push(`insert into public.${table} (${cols.join(", ")}) values`);
  out.push(rows.map((r) => `  (${r.join(", ")})`).join(",\n"));
  out.push(`on conflict do nothing;\n`);
};

insert(
  "media",
  ["id", "src", "width", "height", "variants", "blur", "og", "alt", "caption", "credit", "created_at"],
  media.map((m) => [q(m.id), q(m.src), int(m.width), int(m.height), json(m.variants || []), q(m.blur || ""), q(m.og || ""), l10n(m.alt), l10n(m.caption), q(m.credit || ""), created(m)]),
);
insert(
  "documents",
  ["id", "src", "title", "size", "mimetype", "created_at"],
  documents.map((d) => [q(d.id), q(d.src), l10n(d.title), int(d.size), q(d.mimetype || "application/pdf"), created(d)]),
);
insert(
  "offices",
  ["id", "slug", "title", "nav_label", "organisation", "period", "status", "image", "photo", "intro", "body", "impact", "quote", "quote_source", "agenda_title", "agenda", "sort_order", "created_at"],
  offices.map((o) => [
    q(o.id), q(o.slug), l10n(o.title), l10n(o.navLabel), l10n(o.organisation), l10n(o.period), q(o.status || "current"), ref(o.image), ref(o.photo),
    l10n(o.intro), l10n(o.body), json(groups(o.impact, ["title", "text"])), l10n(o.quote), l10n(o.quoteSource), l10n(o.agendaTitle),
    json(groups(o.agenda, ["title", "text"])), int(o.order ?? 0), created(o),
  ]),
);
insert(
  "pillars",
  ["id", "slug", "title", "summary", "body", "icon", "featured", "sort_order", "created_at"],
  stable(source.all("pillars"), "pillar").map((p) => [q(p.id), q(p.slug), l10n(p.title), l10n(p.summary), l10n(p.body), q(p.icon || "briefcase"), bool(p.featured), int(p.order ?? 0), created(p)]),
);
insert(
  "posts",
  ["id", "slug", "title", "excerpt", "content", "cover_image", "category", "office", "tags", "featured", "status", "publish_at", "created_at"],
  stable(source.all("posts"), "post").map((p) => [
    q(p.id), q(p.slug), l10n(p.title), l10n(p.excerpt), l10n(p.content), ref(p.coverImage), q(p.category || "news"), officeRef(p.office),
    arr(p.tags), bool(p.featured), q(p.status === "published" ? "published" : "draft"), ts(p.publishAt), created(p),
  ]),
);
insert(
  "gallery",
  ["id", "type", "image", "youtube_url", "caption", "album", "office", "taken_on", "created_at"],
  stable(source.all("gallery"), "photo")
    .filter((g) => (g.type === "video" ? g.youtubeUrl : mediaIds.has(g.image)))
    .map((g) => [q(g.id), q(g.type || "photo"), ref(g.image), q(g.youtubeUrl || ""), l10n(g.caption), q(g.album || ""), officeRef(g.office), date(g.date), created(g)]),
);

const events = stable(source.all("events"), "event");
insert(
  "events",
  ["id", "slug", "title", "summary", "description", "image", "start_date", "end_date", "venue", "town", "map_url", "scope", "office", "status", "publish_at", "created_at"],
  events.map((e) => [
    q(e.id), q(e.slug), l10n(e.title), l10n(e.summary), l10n(e.description), ref(e.image), ts(e.startDate), ts(e.endDate), q(e.venue || ""), q(e.town || ""),
    q(e.mapUrl || ""), q(e.scope || "mombasa"), officeRef(e.office), q(e.status === "published" ? "published" : "draft"), ts(e.publishAt), created(e),
  ]),
);
insert("event_photos", ["event_id", "media_id", "position"], events.flatMap((e) => (e.gallery || []).filter((id) => mediaIds.has(id)).map((id, i) => [q(e.id), q(id), String(i)])));

const projects = stable(source.all("projects"), "project");
insert(
  "projects",
  ["id", "slug", "title", "summary", "goal", "impact", "location", "cover_image", "category", "stage", "office", "status", "publish_at", "created_at"],
  projects.map((p) => [
    q(p.id), q(p.slug), l10n(p.title), l10n(p.summary), l10n(p.goal), l10n(p.impact), q(p.location || ""), ref(p.coverImage), q(p.category || "community"),
    q(p.stage || "ongoing"), officeRef(p.office), q(p.status === "published" ? "published" : "draft"), ts(p.publishAt), created(p),
  ]),
);
insert("project_photos", ["project_id", "media_id", "position"], projects.flatMap((p) => (p.gallery || []).filter((id) => mediaIds.has(id)).map((id, i) => [q(p.id), q(id), String(i)])));

insert(
  "timeline",
  ["id", "title", "period", "role", "description", "highlights", "image", "sort_order", "created_at"],
  stable(source.all("timeline"), "timeline").map((t) => [q(t.id), l10n(t.title), q(t.period || ""), q(t.role || "student"), l10n(t.description), json((t.highlights || []).map((h) => (typeof h === "string" ? { en: h, sw: "" } : h))), ref(t.image), int(t.order ?? 0), created(t)]),
);
insert(
  "press_links",
  ["id", "title", "outlet", "url", "published_on", "created_at"],
  stable(source.all("pressLinks"), "press").filter((p) => /^https?:\/\//i.test(p.url || "")).map((p) => [q(p.id), q(p.title), q(p.outlet || ""), q(p.url), date(p.date), created(p)]),
);

// ---------- single-row pages ----------
const pages = source.getDoc("pages");
const upsert = (table, values) => {
  const cols = Object.keys(values);
  out.push(`insert into public.${table} (id, ${cols.join(", ")}) values (true, ${cols.map((c) => values[c]).join(", ")})`);
  out.push(`on conflict (id) do update set ${cols.map((c) => `${c} = excluded.${c}`).join(", ")};\n`);
};
const s = pages.site || {};
upsert("site_settings", {
  phone: q(s.phone || ""), email: q(s.email || ""), media_email: q(s.mediaEmail || ""), address: l10n(s.address), whatsapp: q((s.whatsapp || "").replace(/\D/g, "")),
  map_embed_url: q(/^https:\/\/www\.openstreetmap\.org\//.test(s.mapEmbedUrl || "") ? s.mapEmbedUrl : ""),
  socials: json((s.socials || []).filter((x) => x.platform && x.url).map((x) => ({ platform: x.platform, url: x.url, handle: x.handle || "" }))),
  published_by: l10n(s.publishedBy), party_url: q(s.partyUrl || ""), profile_pdf: docRef(s.profilePdf), manifesto_pdf: docRef(s.manifestoPdf), press_kit: docRef(s.pressKit),
  header_agenda: ref(s.headerAgenda), header_blog: ref(s.headerBlog), header_gallery: ref(s.headerGallery),
  header_events: ref(s.headerEvents), header_projects: ref(s.headerProjects), header_contact: ref(s.headerContact),
});
const h = pages.home || {};
upsert("home_page", {
  slides: json(h.slides || []), video_thumb: ref(h.videoThumb), about_heading: l10n(h.aboutHeading), about_body: l10n(h.aboutBody), about_image: ref(h.aboutImage),
  key_numbers: json(h.keyNumbers || []), youtube_url: q(h.youtubeUrl || ""), video_title: l10n(h.videoTitle),
});
const a = pages.about || {};
upsert("about_page", {
  intro: l10n(a.intro), portrait: ref(a.portrait), biography: l10n(a.biography), '"values"': json(groups(a.values, ["title", "text"])),
  personal_story: l10n(a.personalStory), story_image: ref(a.storyImage),
});
const lg = pages.legal || {};
upsert("legal_pages", { last_updated: date(lg.lastUpdated || new Date().toISOString()), privacy: l10n(lg.privacy), terms: l10n(lg.terms), cookies: l10n(lg.cookies) });

if (tmp) fs.rmSync(tmp, { recursive: true, force: true });

const header = `-- Seed data for the Supabase schema in supabase/schema.sql.
-- Generated by \`npm run sql:export${fromData ? " -- --from-data" : ""}\` from ${fromData ? "the website's database" : "the starter content (seed/content.js)"}.
-- Run after schema.sql (Supabase → SQL Editor). Re-running skips rows that already exist
-- and refreshes the single-row pages and settings. Messages and admin accounts are not included.

begin;
`;
const file = path.join(config.root, "supabase", "seed.sql");
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, `${header}\n${out.join("\n")}\ncommit;\n`);
console.log(`Wrote ${path.relative(config.root, file)} from ${fromData ? "the database" : "the starter content"}.`);
