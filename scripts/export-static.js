/**
 * Builds the static content files in content/static/ that the site serves while CONTENT_SOURCE=static.
 *
 *   npm run static:export               from the starter content in seed/content.js
 *   npm run static:export -- --from-data   freeze what is in the database now (DATA_DIR), published items only
 *
 * Sections: His work (offices), Agenda (pillars), Contacts (site settings), Blog (posts), Gallery,
 * plus the photo records they refer to. Commit the files to ship them with the code.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const config = require("../src/config");
const { Store, store } = require("../src/store");
const { seed } = require("../src/seed");

const fromData = process.argv.includes("--from-data");
const out = config.staticDir;

let source = store;
let tmp = "";
if (!fromData) {
  // Run the seed into a throwaway folder so the database is untouched.
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ho-static-"));
  source = new Store(tmp);
  seed(source);
}

const live = (d) => d.status === undefined || (d.status === "published" && (!d.publishAt || new Date(d.publishAt) <= new Date()));
// Stable ids (and, for the starter content, fixed timestamps) keep git diffs small when the files are regenerated.
const STAMP = "2026-01-01T00:00:00.000Z";
const fixTime = (d) => (fromData ? d : { ...d, ...(d.createdAt && { createdAt: STAMP }), ...(d.updatedAt && { updatedAt: STAMP }) });
const stable = (list, prefix) => list.map((d, i) => fixTime({ ...d, id: d.slug || `${prefix}-${i + 1}` }));

const offices = stable(source.all("offices"), "office");
const pillars = stable(source.all("pillars"), "pillar");
const posts = stable(source.all("posts").filter(live), "post");
const gallery = stable(source.all("gallery"), "photo");
const { updatedAt, ...pagesDoc } = source.getDoc("pages"); // eslint-disable-line no-unused-vars
const site = pagesDoc.site || {};

// Only the photo records these sections use.
const used = new Set();
const add = (id) => id && used.add(id);
offices.forEach((o) => [o.image, o.photo].forEach(add));
posts.forEach((p) => add(p.coverImage));
gallery.forEach((g) => add(g.image));
Object.keys(site).filter((k) => k.startsWith("header")).forEach((k) => add(site[k]));
const media = source.all("media").filter((m) => used.has(m.id)).map(fixTime);

fs.mkdirSync(out, { recursive: true });
const files = { offices, pillars, posts, gallery, media, pages: { site } };
for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(out, `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);

if (tmp) fs.rmSync(tmp, { recursive: true, force: true });

const uploads = media.filter((m) => (m.src || "").startsWith("/uploads/")).length;
console.log(
  `Static content written to ${path.relative(config.root, out)}/ from ${fromData ? `the database (${config.dataDir})` : "the starter content"}:`,
  `${offices.length} offices, ${pillars.length} agenda pillars, ${posts.length} posts, ${gallery.length} gallery items, ${media.length} photos.`,
);
if (uploads) console.log(`Note: ${uploads} photo(s) live in public/uploads/, which is not in git. Keep those files on the server.`);
