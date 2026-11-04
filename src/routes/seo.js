const express = require("express");
const config = require("../config");
const { store } = require("../store");
const { isLive } = require("../content");
const { locales } = require("../i18n");

const router = express.Router();

router.get("/robots.txt", (req, res) => {
  res.type("text/plain").send(`User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${config.siteUrl}/sitemap.xml\n`);
});

/** Every public page in English and Kiswahili, with hreflang alternates. */
router.get("/sitemap.xml", (req, res) => {
  const pages = ["", "/about", "/agenda", "/blog", "/gallery", "/events", "/projects", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies"].map((p) => ({ path: p }));
  for (const o of store.all("offices")) pages.push({ path: `/${o.slug}`, lastmod: o.updatedAt });
  for (const [coll, base] of [["posts", "/blog"], ["events", "/events"], ["projects", "/projects"]]) {
    for (const d of store.all(coll)) if (isLive(d, false) && d.slug) pages.push({ path: `${base}/${d.slug}`, lastmod: d.updatedAt });
  }
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const urls = pages.flatMap(({ path, lastmod }) =>
    locales.map(
      (l) => `  <url>
    <loc>${esc(`${config.siteUrl}/${l}${path}`)}</loc>${lastmod ? `\n    <lastmod>${lastmod.slice(0, 10)}</lastmod>` : ""}
${locales.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${esc(`${config.siteUrl}/${a}${path}`)}"/>`).join("\n")}
  </url>`,
    ),
  );
  res
    .type("application/xml")
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`);
});

module.exports = router;
