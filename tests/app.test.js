/* End-to-end tests against a real server with a throwaway data folder. Run: npm test */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ho-test-"));
process.env.DATA_DIR = dataDir;
process.env.NODE_ENV = "test";
process.env.SITE_URL = "http://localhost";
process.env.CONTENT_SOURCE = "database"; // these tests edit content through the admin
delete process.env.SMTP_HOST;

const { createApp } = require("../src/server");
const { store } = require("../src/store");

let server;
let base;

/** Minimal browser: keeps cookies, never follows redirects. */
function client() {
  const jar = new Map();
  const call = async (url, { method = "GET", form, headers = {} } = {}) => {
    const res = await fetch(base + url, {
      method,
      redirect: "manual",
      headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}), ...headers },
      body: form ? new URLSearchParams(form).toString() : undefined,
    });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(";");
      const i = pair.indexOf("=");
      jar.set(pair.slice(0, i), pair.slice(i + 1));
    }
    return { res, text: res.status === 204 ? "" : await res.text() };
  };
  const csrf = (html) => /name="_csrf" value="([^"]+)"/.exec(html)?.[1] || "";
  return { call, csrf, jar };
}

before(async () => {
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

test("root redirects by language", async () => {
  const { call } = client();
  assert.equal((await call("/")).res.headers.get("location"), "/en");
  assert.equal((await call("/", { headers: { "accept-language": "sw-KE,sw;q=0.9" } })).res.headers.get("location"), "/sw");
  assert.equal((await call("/about")).res.headers.get("location"), "/en/about");
});

test("all public pages render in both languages", async () => {
  const { call } = client();
  const post = store.all("posts")[0].slug;
  // The starter content has no events or projects: add one of each to cover their pages.
  const event = store.insert("events", { title: { en: "Test event" }, slug: "test-event", startDate: "2099-01-01T09:00:00.000Z", status: "published", scope: "mombasa" }).slug;
  const project = store.insert("projects", { title: { en: "Test project" }, slug: "test-project", status: "published", category: "community", stage: "ongoing" }).slug;
  const offices = store.all("offices").map((o) => `/${o.slug}`);
  assert.ok(offices.length >= 4, "starter offices are seeded");
  const paths = ["", "/about", ...offices, "/projects", `/projects/${project}`, "/agenda", "/blog", `/blog/${post}`, "/gallery", "/events", `/events/${event}`, "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies"];
  for (const locale of ["en", "sw"]) {
    for (const p of paths) {
      const { res, text } = await call(`/${locale}${p}`);
      assert.equal(res.status, 200, `/${locale}${p}`);
      assert.match(text, new RegExp(`<html lang="${locale}">`));
    }
  }
  assert.equal((await call("/en/nothing-here")).res.status, 404);
  assert.equal((await call("/en/blog/unknown-slug")).res.status, 404);
});

test("hero slider and old URLs", async () => {
  const { call } = client();
  const home = (await call("/en")).text;
  assert.match(home, /SEN\. HASSAN/);
  assert.ok((home.match(/data-slide-dot=/g) || []).length >= 2, "several hero slides");
  const post = store.all("posts")[0].slug;
  for (const [from, to] of [["/en/news", "/en/blog"], [`/en/news/${post}`, `/en/blog/${post}`], ["/sw/vision", "/sw/agenda"], ["/en/uda", "/en/secretary-general"], ["/en/media", "/en/gallery"], ["/en/work", "/en/about#journey"]]) {
    const { res } = await call(from);
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get("location"), to, from);
  }
});

test("security headers are set", async () => {
  const { res } = await client().call("/en");
  assert.match(res.headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.match(res.headers.get("content-security-policy"), /script-src 'self' 'nonce-/);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.equal(res.headers.get("x-powered-by"), null);
  assert.equal(res.headers.get("set-cookie"), null, "visitors get no cookies");
});

test("SEO files and metadata", async () => {
  const { call } = client();
  assert.match((await call("/robots.txt")).text, /Disallow: \/admin/);
  const sitemap = (await call("/sitemap.xml")).text;
  assert.match(sitemap, /hreflang="sw"/);
  assert.match(sitemap, new RegExp(`/en/blog/${store.all("posts")[0].slug}`));
  const home = (await call("/en")).text;
  assert.match(home, /"@type":"Person"/);
  assert.match(home, /property="og:image" content="http:\/\/localhost\/images\/og-default\.jpg"/);
  assert.match(home, /hreflang="sw" href="http:\/\/localhost\/sw"/);
});

test("contact form: validation, spam traps, storage, rate limit", async () => {
  const { call } = client();
  const started = String(Date.now() - 10_000);
  const valid = { startedAt: started, type: "media", name: "Test Person", email: "t@example.com", phone: "+254 700 000000", organisation: "Daily Test", subject: "Interview", message: "Hello, a request please.", consent: "on" };

  const bad = await call("/en/contact", { method: "POST", form: { ...valid, email: "nope", consent: "" } });
  assert.equal(bad.res.status, 422);
  assert.match(bad.text, /aria-invalid="true"/);
  assert.match(bad.text, /value="Test Person"/, "keeps what the visitor typed");

  const before = store.all("messages").length;
  const honeypot = await call("/en/contact", { method: "POST", form: { ...valid, website: "spam" } });
  const tooFast = await call("/en/contact", { method: "POST", form: { ...valid, startedAt: String(Date.now()) } });
  assert.equal(honeypot.res.status, 303);
  assert.equal(tooFast.res.status, 303);
  assert.equal(store.all("messages").length, before, "bots are not stored");

  const ok = await call("/en/contact", { method: "POST", form: valid });
  assert.equal(ok.res.headers.get("location"), "/en/contact?sent=1");
  const saved = store.all("messages").at(-1);
  assert.equal(saved.type, "media");
  assert.ok(saved.consentAt && saved.ipHash && !saved.ip, "consent recorded, IP only hashed");

  for (let i = 0; i < 4; i++) await call("/en/contact", { method: "POST", form: valid });
  assert.equal((await call("/en/contact", { method: "POST", form: valid })).res.status, 429);
});

test("admin: setup, login, CSRF, roles, drafts, preview, CSV", async () => {
  const admin = client();
  assert.equal((await admin.call("/admin")).res.headers.get("location"), "/admin/setup");

  let page = await admin.call("/admin/setup");
  const pw = "correct-horse-battery";
  let r = await admin.call("/admin/setup", { method: "POST", form: { _csrf: admin.csrf(page.text), name: "Test Admin", email: "admin@example.com", password: pw, confirm: pw } });
  assert.equal(r.res.headers.get("location"), "/admin");
  assert.equal(store.all("users")[0].role, "admin");
  assert.equal((await client().call("/admin/setup")).res.headers.get("location"), "/admin/login", "setup only works once");

  // Wrong password, then right one
  const anon = client();
  page = await anon.call("/admin/login");
  r = await anon.call("/admin/login", { method: "POST", form: { _csrf: anon.csrf(page.text), email: "admin@example.com", password: "wrong-password" } });
  assert.equal(r.res.status, 401);

  // CSRF: a POST without the token is rejected
  page = await admin.call("/admin/pages/home");
  assert.equal(page.res.status, 200);
  r = await admin.call("/admin/pages/home", { method: "POST", form: { eyebrow: { en: "x" } } });
  assert.equal(r.res.status, 403);

  // Draft post: hidden from the public, visible in preview
  page = await admin.call("/admin/c/posts/new");
  const token = admin.csrf(page.text);
  r = await admin.call("/admin/c/posts", {
    method: "POST",
    form: { _csrf: token, "title[en]": "Unpublished statement", "content[en]": "<p>Body</p><script>alert(1)</script>", status: "draft", category: "news" },
  });
  assert.equal(r.res.status, 302);
  const draft = store.findBy("posts", "slug", "unpublished-statement");
  assert.ok(draft);
  assert.doesNotMatch(draft.content.en, /<script/, "rich text is sanitized");
  assert.equal((await client().call("/en/blog/unpublished-statement")).res.status, 404);
  await admin.call("/admin/preview?path=/en/blog/unpublished-statement");
  const preview = await admin.call("/en/blog/unpublished-statement");
  assert.equal(preview.res.status, 200);
  assert.match(preview.text, /Preview mode/);

  // Scheduled post: published status with a future date stays hidden
  r = await admin.call("/admin/c/posts", { method: "POST", form: { _csrf: token, "title[en]": "Future statement", status: "published", publishAt: "2099-01-01T09:00", category: "news" } });
  assert.equal((await client().call("/en/blog/future-statement")).res.status, 404);
  assert.equal(store.findBy("posts", "slug", "future-statement").publishAt, "2099-01-01T06:00:00.000Z", "Kenya time stored as UTC");

  // CSV export neutralises spreadsheet formulas
  store.insert("messages", { type: "general", status: "new", name: "=HYPERLINK(1)", email: "x@example.com", subject: "s", message: "m" });
  const csv = await admin.call("/admin/messages/export.csv");
  assert.equal(csv.res.status, 200);
  assert.match(csv.text, /"'=HYPERLINK\(1\)"/);
  assert.equal((await client().call("/admin/messages/export.csv")).res.status, 302, "export needs sign-in");

  // Editor cannot manage the team
  page = await admin.call("/admin/users");
  await admin.call("/admin/users", { method: "POST", form: { _csrf: admin.csrf(page.text), name: "Ed", email: "ed@example.com", role: "editor", password: "editor-password" } });
  const editor = client();
  page = await editor.call("/admin/login");
  r = await editor.call("/admin/login", { method: "POST", form: { _csrf: editor.csrf(page.text), email: "ed@example.com", password: "editor-password" } });
  assert.equal(r.res.status, 302);
  assert.equal((await editor.call("/admin/users")).res.status, 403);
  assert.equal((await editor.call("/admin/c/posts")).res.status, 200);

  // Switch content source from admin
  const dash = await admin.call("/admin");
  const toggleRes = await admin.call("/admin/content-source", { method: "POST", form: { _csrf: admin.csrf(dash.text) } });
  assert.equal(toggleRes.res.status, 302);
});
