const config = require("./config");
const { Store, store } = require("./store");

/**
 * Where each content section is read from.
 *
 *  - "static":   JSON files in content/static/, shipped with the code (read-only).
 *  - "database": the live data store that the admin panel writes to.
 *
 * Can be switched via the Admin Panel switch or CONTENT_SOURCE in .env.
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

let runtimeOverride = null;

const getStoredMode = () => {
  try {
    const site = store.getDoc("pages")?.site;
    if (site?.contentSource === "static" || site?.contentSource === "database") {
      return site.contentSource;
    }
  } catch {
    // fallback if store not yet ready
  }
  return config.contentSource || "static";
};

const getMode = () => runtimeOverride || getStoredMode();

/** Switch mode at runtime and persist to the database. */
const setMode = (next) => {
  const normalized = next === "database" ? "database" : "static";
  runtimeOverride = normalized;
  try {
    const pages = store.getDoc("pages") || {};
    store.setDoc("pages", {
      ...pages,
      site: {
        ...(pages.site || {}),
        contentSource: normalized,
      },
    });
  } catch (err) {
    console.warn("[sources] Failed to persist contentSource:", err.message);
  }
};

const isStatic = (section) => getMode() === "static" && Object.hasOwn(SECTIONS, section);
const sourceOf = (section) => (isStatic(section) ? "static" : "database");
const storeFor = (section) => (isStatic(section) ? staticStore : store);

/** Media library plus, in static mode, the photos the static files refer to. */
const allMedia = () => (getMode() === "static" ? [...store.all("media"), ...staticStore.all("media")] : store.all("media"));

/** Which collection or setting belongs to a static section (for admin notices). */
const sectionOfCollection = (name) => Object.keys(SECTIONS).find((k) => SECTIONS[k].collection === name);

module.exports = { SECTIONS, staticStore, getMode, setMode, isStatic, sourceOf, storeFor, allMedia, sectionOfCollection };
