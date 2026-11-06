/* JSON API (/api/v1) in static mode and after switching to the database. Run: npm test */
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "ho-api-"));
process.env.NODE_ENV = "test";
process.env.SITE_URL = "http://localhost";
process.env.CONTENT_SOURCE = "static";
process.env.API_CORS_ORIGINS = "https://app.example.com";

const { createApp } = require("../src/server");
const { store } = require("../src/store");
const sources = require("../src/sources");

let server;
let base;
const get = async (url, headers = {}) => {
  const res = await fetch(base + url, { headers });
  return { res, body: await res.json() };
};

before(async () => {
  server = createApp().listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => {
  server.close();
  fs.rmSync(process.env.DATA_DIR, { recursive: true, force: true });
});

test("index lists endpoints and the source of each section", async () => {
  const { res, body } = await get("/api/v1");
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("set-cookie"), null, "the API sets no cookies");
  assert.deepEqual(body.data.sources, { offices: "static", agenda: "static", contact: "static", blog: "static", gallery: "static" });
});

test("static mode serves the files in content/static", async () => {
  const offices = await get("/api/v1/offices");
  assert.equal(offices.body.meta.source, "static");
  assert.ok(offices.body.data.length >= 4);
  assert.equal(offices.body.data[0].status, "current");

  const sg = await get("/api/v1/offices/secretary-general");
  assert.equal(sg.res.status, 200);
  assert.ok(sg.body.data.impact.length > 0);
  assert.match(sg.body.data.image.src, /^http:\/\/localhost\/images\//, "image URLs are absolute");
  assert.equal((await get("/api/v1/offices/nope")).res.status, 404);

  const agenda = await get("/api/v1/agenda?locale=sw");
  assert.equal(agenda.body.meta.locale, "sw");
  assert.ok(agenda.body.data.length > 0);

  const contact = await get("/api/v1/contact");
  assert.equal(contact.body.data.address, "Mombasa, Kenya");

  const posts = await get("/api/v1/posts?limit=1");
  assert.equal(posts.body.data.length, 1);
  assert.equal(posts.body.meta.pagination.limit, 1);
  assert.ok(posts.body.meta.pagination.total >= 1);
  const slug = posts.body.data[0].slug;
  const post = await get(`/api/v1/posts/${slug}`);
  assert.equal(post.res.status, 200);
  assert.ok(post.body.data.content.length > 0);

  const gallery = await get("/api/v1/gallery?type=photo");
  assert.ok(gallery.body.data.every((g) => g.type === "photo" && g.image.src));
});

test("database edits are not shown until the source is switched", async () => {
  store.insert("posts", { title: { en: "From the database" }, slug: "from-the-database", status: "published", content: { en: "<p>Body</p>" } });
  assert.equal((await get("/api/v1/posts/from-the-database")).res.status, 404);
  sources.setMode("database");
  try {
    const { res, body } = await get("/api/v1/posts/from-the-database");
    assert.equal(res.status, 200);
    assert.equal(body.meta.source, "database");
    assert.equal((await fetch(`${base}/en/blog/from-the-database`)).status, 200, "the website follows the same source");
  } finally {
    sources.setMode("static");
  }
});

test("the website pages render from static content", async () => {
  for (const p of ["/en/secretary-general", "/en/agenda", "/en/blog", "/en/gallery", "/en/contact", "/sw/eala"]) {
    assert.equal((await fetch(base + p)).status, 200, p);
  }
});

test("read-only, CORS allow-list, JSON errors", async () => {
  const post = await fetch(`${base}/api/v1/posts`, { method: "POST" });
  assert.equal(post.status, 405);
  const allowed = await get("/api/v1/agenda", { origin: "https://app.example.com" });
  assert.equal(allowed.res.headers.get("access-control-allow-origin"), "https://app.example.com");
  const other = await get("/api/v1/agenda", { origin: "https://evil.example" });
  assert.equal(other.res.headers.get("access-control-allow-origin"), null);
  const missing = await get("/api/v1/unknown");
  assert.equal(missing.res.status, 404);
  assert.equal(missing.body.error.code, "not_found");
  assert.throws(() => sources.staticStore.write("posts", []), /read-only/);
});
