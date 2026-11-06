const config = require("./config");
const { Store, store } = require("./store");

/**
 * Where each content section is read from.
 *
 *  - "static":   JSON files in content/static/, shipped with the code (read-only).
 *  - "database": the live data store that the admin panel writes to.
 *
 * Set CONTENT_SOURCE=static (default) or CONTENT_SOURCE=database in .env. Only the sections below can be
 * static; everything else (home page, about, events, projects, messages, users…) always uses the database.
 */
const SECTIONS = {
  offices: { label: "His work", collection: "offices" },
  agenda: { label: "Agenda", collection: "pillars" },
  contact: { label: "Contacts", collection: "pages.site" },
  blog: { label: "Blog", collection: "posts" },
  gallery: { label: "Gallery", collection: "gallery" },
};

/** Read-only store over content/static/. Refuses writes so nothing edits the shipped files by accident. */
class StaticStore extends Store {
  write() {
    throw new Error("Static content is read-only. Edit content/static/*.json or run `npm run static:export`.");
  }
}

const staticStore = new StaticStore(config.staticDir);
let mode = config.contentSource;

const getMode = () => mode;
/** Switch at runtime (used by tests; the site reads CONTENT_SOURCE once at start-up). */
const setMode = (next) => {
  mode = next === "static" ? "static" : "database";
};
const isStatic = (section) => mode === "static" && Object.hasOwn(SECTIONS, section);
const sourceOf = (section) => (isStatic(section) ? "static" : "database");
const storeFor = (section) => (isStatic(section) ? staticStore : store);

/** Media library plus, in static mode, the photos the static files refer to. */
const allMedia = () => (mode === "static" ? [...store.all("media"), ...staticStore.all("media")] : store.all("media"));

/** Which collection or setting belongs to a static section (for admin notices). */
const sectionOfCollection = (name) => Object.keys(SECTIONS).find((k) => SECTIONS[k].collection === name);

module.exports = { SECTIONS, staticStore, getMode, setMode, isStatic, sourceOf, storeFor, allMedia, sectionOfCollection };
