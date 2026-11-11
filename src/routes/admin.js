const express = require("express");
const bcrypt = require("bcryptjs");
const multer = require("multer");
const { store } = require("../store");
const { collections, pages } = require("../admin/schemas");
const { parseFields, toLocalInput } = require("../admin/forms");
const { saveUpload, saveDocument, deleteFiles, IMAGE_TYPES, DOC_TYPES, hasSharp } = require("../media");
const { uniqueSlug } = require("../seed");
const { verifyCsrf, loginLimiter } = require("../security");
const { tr } = require("../i18n");
const sources = require("../sources");
const supabase = require("../supabase");

const router = express.Router();
router.use((req, res, next) => {
  res.set("Cache-Control", "private, no-store");
  res.set("X-Robots-Tag", "noindex, nofollow");
  next();
});

// ---------- helpers ----------
const usersExist = () => store.all("users").length > 0;
const requireUser = (req, res, next) => {
  if (req.user) return next();
  if (!usersExist()) return res.redirect("/admin/setup");
  res.redirect(`/admin/login?next=${encodeURIComponent(req.originalUrl)}`);
};
const requireAdmin = (req, res, next) =>
  req.user?.role === "admin" ? next() : res.status(403).render("admin/error.njk", { message: "Only an Admin can do this." });
const safeNext = (v) => (typeof v === "string" && /^\/admin(\/[\w\-/?=&.%]*)?$/.test(v) ? v : "/admin");
const flash = (req, type, text) => {
  req.session.flash = { type, text };
};
const view = (req, res, name, data = {}) => {
  const f = req.session.flash;
  if (f) req.session.flash = null;
  const newMessages = store.all("messages").filter((m) => m.status === "new").length;
  const officeList = store.all("offices").sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  // Sections served from content/static/ while CONTENT_SOURCE=static: edits are saved but not shown yet.
  const m = /^\/(?:c\/([\w-]+)|pages\/(site))/.exec(req.path);
  const section = m && sources.sectionOfCollection(m[1] || "pages.site");
  const staticNotice = section && sources.isStatic(section) ? sources.SECTIONS[section].label : "";
  const contentMode = sources.getMode();
  res.render(`admin/${name}.njk`, { ...data, flash: f, nav: { collections, pages }, newMessages, currentPath: req.path, tr, officeList, staticNotice, contentMode });
};
const mediaList = () => store.all("media").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
const docList = () => store.all("documents").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

const PASSWORD_MIN = 10;
let dummy;
const dummyHash = () => (dummy ??= bcrypt.hashSync("not-a-real-password", 12));
const newSession = (req, user) => {
  req.session.uid = user.id;
  req.session.sv = user.sessionVersion;
  req.session.csrf = null; // fresh token after sign-in
};

// ---------- sign in / first-run setup ----------
router.get("/setup", (req, res) => (usersExist() ? res.redirect("/admin/login") : view(req, res, "setup", { values: {} })));
router.post("/setup", verifyCsrf, async (req, res) => {
  if (usersExist()) return res.redirect("/admin/login");
  const email = String(req.body.email || "").trim().toLowerCase();
  const name = String(req.body.name || "").trim().slice(0, 100);
  const password = String(req.body.password || "");
  const error = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? "Enter a valid email address."
    : !name
      ? "Enter your name."
      : password.length < PASSWORD_MIN
        ? `Use a password of at least ${PASSWORD_MIN} characters.`
        : password !== req.body.confirm
          ? "The passwords do not match."
          : "";
  if (error) return view(req, res, "setup", { error, values: { email, name } });
  const user = store.insert("users", { email, name, role: "admin", passwordHash: await bcrypt.hash(password, 12), sessionVersion: 1 });
  supabase.saveAdminUser(user).catch(() => {});
  newSession(req, user);
  flash(req, "success", "Your Admin account is ready. Welcome!");
  res.redirect("/admin");
});

router.get("/login", (req, res) => {
  if (!usersExist()) return res.redirect("/admin/setup");
  if (req.user) return res.redirect(safeNext(req.query.next));
  view(req, res, "login", { next: safeNext(req.query.next) });
});
router.post("/login", loginLimiter, verifyCsrf, async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const user = store.findBy("users", "email", email);
  // Always run bcrypt so the response time does not reveal whether the email exists.
  const ok = await bcrypt.compare(String(req.body.password || ""), user?.passwordHash || dummyHash());
  if (!user || !ok) {
    res.status(401);
    return view(req, res, "login", { error: "Wrong email or password.", email, next: safeNext(req.body.next) });
  }
  store.update("users", user.id, { lastLoginAt: new Date().toISOString() });
  newSession(req, user);
  res.redirect(safeNext(req.body.next));
});
router.post("/logout", verifyCsrf, (req, res) => {
  req.session = null;
  res.redirect("/admin/login");
});

// Everything below needs a signed-in user.
router.use(requireUser);
router.use((req, res, next) => (req.method === "POST" && !req.is("multipart/form-data") ? verifyCsrf(req, res, next) : next()));

// ---------- dashboard ----------
router.get("/", (req, res) => {
  const counts = Object.fromEntries(Object.keys(collections).map((k) => [k, store.all(k).length]));
  const messages = store.all("messages").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5);
  const drafts = ["posts", "events", "projects"].flatMap((k) =>
    store.all(k).filter((d) => d.status !== "published" || (d.publishAt && new Date(d.publishAt) > new Date())).map((d) => ({ ...d, _collection: k })),
  );
  view(req, res, "dashboard", { counts, messages, drafts, hasSharp });
});

// ---------- preview ----------
const safePreviewPath = (p) => (typeof p === "string" && /^\/(en|sw)(\/[\w\-/#]*)?$/.test(p) ? p : null);
router.get("/preview", (req, res) => {
  const path = safePreviewPath(req.query.path);
  if (!path) return res.status(400).render("admin/error.njk", { message: "Invalid preview link." });
  req.session.preview = true;
  res.redirect(path);
});
router.post("/preview/exit", (req, res) => {
  req.session.preview = false;
  res.redirect(safePreviewPath(req.body.path) || "/");
});

// ---------- toggle public site content source ----------
router.post("/content-source", verifyCsrf, (req, res) => {
  const current = sources.getMode();
  const next = current === "static" ? "database" : "static";
  sources.setMode(next);
  flash(
    req,
    "success",
    next === "database"
      ? "Public website is now LIVE on the dynamic database! Visitors see all content saved in the admin."
      : "Public website switched to STATIC mode. Visitors see pre-verified static files.",
  );
  const back = req.get("Referrer") || "/admin";
  res.redirect(back);
});

// ---------- media library ----------
const upload = (types, maxMb) =>
  multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: maxMb * 1024 * 1024, files: 20 },
    fileFilter: (req, file, cb) => cb(null, Boolean(types[file.mimetype])),
  });

router.get("/media", (req, res) => view(req, res, "media", { items: mediaList(), hasSharp }));
router.post("/media", upload(IMAGE_TYPES, 15).array("files", 20), verifyCsrf, async (req, res) => {
  const files = req.files || [];
  if (!files.length) flash(req, "error", "Choose one or more images (JPG, PNG, WebP).");
  let done = 0;
  for (const file of files) {
    try {
      const saved = await saveUpload(file);
      const alt = String(req.body.alt || "").trim() || file.originalname.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
      store.insert("media", { ...saved, alt: { en: alt, sw: "" }, caption: { en: "", sw: "" }, credit: "" });
      done++;
    } catch (err) {
      console.error("[media] upload failed", err.message);
      flash(req, "error", `Could not process ${file.originalname}. Is it a valid image?`);
    }
  }
  if (done) flash(req, "success", `${done} image${done > 1 ? "s" : ""} uploaded. Add a description for each one so blind visitors know what it shows.`);
  res.redirect("/admin/media");
});
router.post("/media/:id", (req, res) => {
  const m = store.get("media", req.params.id);
  if (!m) return res.redirect("/admin/media");
  const s = (v) => String(v ?? "").trim().slice(0, 300);
  store.update("media", m.id, {
    alt: { en: s(req.body.alt?.en), sw: s(req.body.alt?.sw) },
    caption: { en: s(req.body.caption?.en), sw: s(req.body.caption?.sw) },
    credit: s(req.body.credit),
  });
  flash(req, "success", "Image details saved.");
  res.redirect(`/admin/media#m-${m.id}`);
});
router.post("/media/:id/delete", (req, res) => {
  const m = store.get("media", req.params.id);
  if (m) {
    deleteFiles(m);
    store.remove("media", m.id);
    flash(req, "success", "Image deleted. Pages that used it now show the green placeholder.");
  }
  res.redirect("/admin/media");
});

router.get("/documents", (req, res) => view(req, res, "documents", { items: docList() }));
router.post("/documents", upload(DOC_TYPES, 25).single("file"), verifyCsrf, (req, res) => {
  try {
    if (!req.file) throw new Error("Choose a PDF or ZIP file.");
    const saved = saveDocument(req.file);
    const title = String(req.body.title || "").trim().slice(0, 200) || req.file.originalname;
    store.insert("documents", { ...saved, title: { en: title, sw: "" } });
    flash(req, "success", "Document uploaded. Link it from Site settings (profile, manifesto, press kit).");
  } catch (err) {
    flash(req, "error", err.message);
  }
  res.redirect("/admin/documents");
});
router.post("/documents/:id/delete", (req, res) => {
  const d = store.get("documents", req.params.id);
  if (d) {
    deleteFiles(d);
    store.remove("documents", d.id);
    flash(req, "success", "Document deleted.");
  }
  res.redirect("/admin/documents");
});

// ---------- messages (inbox) ----------
router.get("/messages", (req, res) => {
  const { type = "", status = "" } = req.query;
  const items = store
    .all("messages")
    .filter((m) => (!type || m.type === type) && (!status || m.status === status))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  view(req, res, "messages", { items, type, status });
});
const csvCell = (v) => {
  const s = v == null ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; // neutralise spreadsheet formulas
  return `"${safe.replace(/"/g, '""')}"`;
};
router.get("/messages/export.csv", (req, res) => {
  const type = req.query.type;
  const cols = ["createdAt", "type", "status", "name", "email", "phone", "organisation", "subject", "message", "notes"];
  const rows = store
    .all("messages")
    .filter((m) => !type || m.type === type)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((m) => cols.map((c) => csvCell(m[c])).join(","));
  res.set("Content-Type", "text/csv; charset=utf-8");
  res.set("Content-Disposition", `attachment; filename="messages${type ? `-${type}` : ""}-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send("﻿" + [cols.join(","), ...rows].join("\r\n"));
});
router.get("/messages/:id", (req, res) => {
  const m = store.get("messages", req.params.id);
  if (!m) return res.redirect("/admin/messages");
  if (m.status === "new") store.update("messages", m.id, { status: "read" });
  view(req, res, "message", { m: { ...m, status: m.status === "new" ? "read" : m.status } });
});
router.post("/messages/:id", (req, res) => {
  const m = store.get("messages", req.params.id);
  if (m) {
    const status = ["new", "read", "replied"].includes(req.body.status) ? req.body.status : m.status;
    store.update("messages", m.id, { status, notes: String(req.body.notes || "").slice(0, 3000) });
    flash(req, "success", "Saved.");
  }
  res.redirect(`/admin/messages/${req.params.id}`);
});
router.post("/messages/:id/delete", requireAdmin, (req, res) => {
  store.remove("messages", req.params.id);
  flash(req, "success", "Message permanently deleted.");
  res.redirect("/admin/messages");
});

// ---------- team ----------
router.get("/users", requireAdmin, (req, res) => view(req, res, "users", { items: store.all("users") }));
router.post("/users", requireAdmin, async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const name = String(req.body.name || "").trim().slice(0, 100);
  const role = req.body.role === "admin" ? "admin" : "editor";
  const password = String(req.body.password || "");
  let error = "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) error = "Enter a valid email address.";
  else if (store.findBy("users", "email", email)) error = "That email already has an account.";
  else if (!name) error = "Enter a name.";
  else if (password.length < PASSWORD_MIN) error = `The temporary password needs at least ${PASSWORD_MIN} characters.`;
  if (error) {
    flash(req, "error", error);
    return res.redirect("/admin/users");
  }
  const createdUser = store.insert("users", { email, name, role, passwordHash: await bcrypt.hash(password, 12), sessionVersion: 1 });
  supabase.saveAdminUser(createdUser).catch(() => {});
  flash(req, "success", `${name} can now sign in. Share the temporary password privately and ask them to change it under “My account”.`);
  res.redirect("/admin/users");
});
const adminCount = () => store.all("users").filter((u) => u.role === "admin").length;
router.post("/users/:id", requireAdmin, async (req, res) => {
  const u = store.get("users", req.params.id);
  if (!u) return res.redirect("/admin/users");
  const role = req.body.role === "admin" ? "admin" : "editor";
  if (u.role === "admin" && role !== "admin" && adminCount() === 1) {
    flash(req, "error", "There must always be at least one Admin.");
    return res.redirect("/admin/users");
  }
  const patch = { role, name: String(req.body.name || u.name).trim().slice(0, 100) };
  const password = String(req.body.password || "");
  if (password) {
    if (password.length < PASSWORD_MIN) {
      flash(req, "error", `Passwords need at least ${PASSWORD_MIN} characters.`);
      return res.redirect("/admin/users");
    }
    patch.passwordHash = await bcrypt.hash(password, 12);
  }
  if (password || role !== u.role) patch.sessionVersion = (u.sessionVersion || 1) + 1; // sign them out everywhere
  const updatedUser = store.update("users", u.id, patch);
  supabase.saveAdminUser(updatedUser).catch(() => {});
  if (u.id === req.user.id && patch.sessionVersion) req.session.sv = patch.sessionVersion;
  flash(req, "success", "Team member updated.");
  res.redirect("/admin/users");
});
router.post("/users/:id/delete", requireAdmin, (req, res) => {
  const u = store.get("users", req.params.id);
  if (!u || u.id === req.user.id) flash(req, "error", "You cannot delete your own account.");
  else if (u.role === "admin" && adminCount() === 1) flash(req, "error", "There must always be at least one Admin.");
  else {
    store.remove("users", u.id);
    flash(req, "success", "Account removed.");
  }
  res.redirect("/admin/users");
});

router.get("/account", (req, res) => view(req, res, "account"));
router.post("/account", async (req, res) => {
  const ok = await bcrypt.compare(String(req.body.current || ""), req.user.passwordHash);
  const password = String(req.body.password || "");
  if (!ok) flash(req, "error", "Your current password is not correct.");
  else if (password.length < PASSWORD_MIN) flash(req, "error", `Use at least ${PASSWORD_MIN} characters.`);
  else if (password !== req.body.confirm) flash(req, "error", "The new passwords do not match.");
  else {
    const sv = (req.user.sessionVersion || 1) + 1;
    const updatedSelf = store.update("users", req.user.id, { passwordHash: await bcrypt.hash(password, 12), sessionVersion: sv });
    supabase.saveAdminUser(updatedSelf).catch(() => {});
    req.session.sv = sv;
    flash(req, "success", "Password changed. Other devices have been signed out.");
  }
  res.redirect("/admin/account");
});

// ---------- single pages ----------
router.get("/pages/:page", (req, res, next) => {
  const schema = pages[req.params.page];
  if (!schema) return next();
  const doc = store.getDoc("pages")[req.params.page] || {};
  view(req, res, "edit", { schema, doc, key: req.params.page, kind: "page", media: mediaList(), documents: docList(), toLocalInput, previewPath: schema.preview ?? null });
});
router.post("/pages/:page", (req, res, next) => {
  const schema = pages[req.params.page];
  if (!schema) return next();
  const { data, errors } = parseFields(schema.fields, req.body);
  if (errors.length) {
    return view(req, res, "edit", { schema, doc: data, key: req.params.page, kind: "page", media: mediaList(), documents: docList(), toLocalInput, errors, previewPath: null });
  }
  const all = store.getDoc("pages");
  store.setDoc("pages", { ...all, [req.params.page]: { ...(all[req.params.page] || {}), ...data } });
  flash(req, "success", `${schema.label} saved. The website is updated.`);
  res.redirect(`/admin/pages/${req.params.page}`);
});

// ---------- collections ----------
router.param("collection", (req, res, next, name) => (collections[name] ? ((req.schema = collections[name]), next()) : next("route")));

router.get("/c/:collection", (req, res) => {
  const schema = req.schema;
  const q = String(req.query.q || "").trim().toLowerCase();
  let items = store.all(req.params.collection);
  if (q) items = items.filter((d) => JSON.stringify([d.title, d.caption, d.outlet]).toLowerCase().includes(q));
  items.sort(schema.sort || ((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)));
  view(req, res, "list", { schema, key: req.params.collection, items, q, now: new Date().toISOString() });
});

const editView = (req, res, doc, extra = {}) =>
  view(req, res, "edit", {
    schema: req.schema,
    doc,
    key: req.params.collection,
    kind: "collection",
    media: mediaList(),
    documents: docList(),
    toLocalInput,
    previewPath: req.schema.preview && doc.id && doc.slug !== undefined ? req.schema.preview(doc) : null,
    ...extra,
  });

router.get("/c/:collection/new", (req, res) => {
  const defaults = Object.fromEntries(req.schema.fields.filter((f) => f.default !== undefined).map((f) => [f.name, f.default]));
  editView(req, res, defaults);
});
router.get("/c/:collection/:id", (req, res) => {
  const doc = store.get(req.params.collection, req.params.id);
  if (!doc) return res.redirect(`/admin/c/${req.params.collection}`);
  editView(req, res, doc);
});

function save(req, res, existing) {
  const name = req.params.collection;
  const schema = req.schema;
  const { data, errors } = parseFields(schema.fields, req.body);
  if (schema.fields.some((f) => f.type === "slug")) {
    const taken = new Set(store.all(name).filter((d) => d.id !== existing?.id).map((d) => d.slug));
    // Offices live at /<slug>: never let one take the address of an existing page.
    if (name === "offices") ["about", "work", "projects", "agenda", "vision", "uda", "blog", "news", "gallery", "media", "events", "contact", "legal", "admin"].forEach((r) => taken.add(r));
    const wanted = String(req.body.slug || "").trim() || tr(data.title, "en") || "item";
    data.slug = uniqueSlug(wanted, taken);
  }
  if (errors.length) return editView(req, res, { ...existing, ...data }, { errors });
  const doc = existing ? store.update(name, existing.id, data) : store.insert(name, data);
  const live = !schema.publishable || doc.status === "published";
  const scheduled = schema.publishable && doc.status === "published" && doc.publishAt && new Date(doc.publishAt) > new Date();
  flash(req, "success", scheduled ? "Saved and scheduled. It will appear on the website at the publish time." : live ? "Saved and published." : "Saved as a draft (not visible on the website).");
  res.redirect(`/admin/c/${name}/${doc.id}`);
}
router.post("/c/:collection", (req, res) => save(req, res, null));
router.post("/c/:collection/:id", (req, res) => {
  const existing = store.get(req.params.collection, req.params.id);
  if (!existing) return res.redirect(`/admin/c/${req.params.collection}`);
  save(req, res, existing);
});
router.post("/c/:collection/:id/delete", (req, res) => {
  store.remove(req.params.collection, req.params.id);
  flash(req, "success", "Deleted.");
  res.redirect(`/admin/c/${req.params.collection}`);
});

router.use((req, res) => res.status(404).render("admin/error.njk", { message: "Page not found." }));

module.exports = router;
