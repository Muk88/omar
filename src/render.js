const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const nunjucks = require("nunjucks");
const sanitizeHtml = require("sanitize-html");
const config = require("./config");
const { formatDate } = require("./i18n");
const icons = require("./icons.json");
const signature = require("./signature.json");

const { SafeString } = nunjucks.runtime;
const escape = (s) => nunjucks.lib.escape(String(s ?? ""));

/** Allowed HTML for rich text written in the admin (Trix output). Applied on save and again on render. */
const richTextOptions = {
  allowedTags: ["p", "div", "br", "h2", "h3", "strong", "b", "em", "i", "del", "a", "ul", "ol", "li", "blockquote", "pre"],
  allowedAttributes: { a: ["href", "title", "target", "rel"] },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  transformTags: {
    h1: "h2",
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};
const cleanHtml = (html) => sanitizeHtml(String(html ?? ""), richTextOptions);

/** Cache-busting: /css/site.css → /css/site.css?v=<hash> */
const versions = new Map();
const asset = (url) => {
  if (!versions.has(url) || !config.isProd) {
    try {
      const buf = fs.readFileSync(path.join(config.root, "public", url));
      versions.set(url, crypto.createHash("sha1").update(buf).digest("hex").slice(0, 10));
    } catch {
      versions.set(url, "0");
    }
  }
  return `${url}?v=${versions.get(url)}`;
};

function createEnv(app) {
  const env = nunjucks.configure(path.join(config.root, "views"), {
    autoescape: true,
    express: app,
    noCache: !config.isProd,
    throwOnUndefined: false,
  });

  /** Escapes text and highlights "[Add …]" placeholders so editors spot missing content. */
  env.addFilter("ph", (text) =>
    new SafeString(
      escape(text).replace(/\[([^\]]+)\]/g, (_, inner) => `<span class="placeholder-text">[${inner}]</span>`),
    ),
  );
  /** Escapes text and marks key words written between *asterisks* with the amber highlight. */
  env.addFilter("hl", (text, cls = "hl") =>
    new SafeString(
      escape(text)
        .replace(/\*([^*]+)\*/g, (_, w) => `<mark class="${cls}">${w}</mark>`)
        .replace(/\[([^\]]+)\]/g, (_, inner) => `<span class="placeholder-text">[${inner}]</span>`),
    ),
  );
  /** Plain text without the *highlight* markers (page titles, share text). */
  env.addFilter("unstar", (text) => String(text ?? "").replace(/\*([^*]+)\*/g, "$1"));
  // Sanitized rich text; "[Add …]" placeholders in text are highlighted for editors.
  env.addFilter("rich", (html) =>
    new SafeString(cleanHtml(html).replace(/\[([^\]<>"]+)\]/g, (_, inner) => `<span class="placeholder-text">[${inner}]</span>`)),
  );
  env.addFilter("hasText", (html) => cleanHtml(html).replace(/<[^>]*>/g, "").trim().length > 0);
  env.addFilter("date", (iso, locale, opts) => formatDate(iso, locale, opts));
  env.addFilter("pad2", (n) => String(n).padStart(2, "0"));
  env.addFilter("isoDate", (iso) => (iso ? new Date(iso).toISOString() : ""));
  /** JSON for <script type="application/json|ld+json"> blocks: escapes "<" so "</script>" cannot break out. */
  env.addFilter("jsonScript", (value) => new SafeString(JSON.stringify(value).replace(/</g, "\\u003c")));
  env.addFilter("digits", (s) => String(s ?? "").replace(/\D/g, ""));
  env.addFilter("isPlaceholder", (s) => /^\s*\[/.test(String(s ?? "")));
  env.addFilter("lookup", (obj, key) => (obj && key != null ? obj[key] : undefined));
  env.addFilter("truncateText", (s, n = 160) => {
    const t = String(s ?? "").replace(/\s+/g, " ").trim();
    return t.length > n ? `${t.slice(0, n - 1)}…` : t;
  });

  env.addGlobal("asset", asset);
  /** Inline Lucide icon. Decorative by default (aria-hidden). */
  env.addGlobal("icon", (name, cls = "size-5", label) => {
    const body = icons[name];
    if (!body) return "";
    const a11y = label ? `role="img" aria-label="${escape(label)}"` : 'aria-hidden="true"';
    return new SafeString(
      `<svg class="${escape(cls)}" ${a11y} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`,
    );
  });
  /** "Hassan Omar" handwritten signature (vector). `draw` animates it as if being written. */
  env.addGlobal("signature", (cls = "h-10 w-auto", draw = false) => {
    const paths = signature.paths
      .map((d, i) => `<path d="${d}" pathLength="1"${draw ? ` style="--d:${(i * 0.14).toFixed(2)}s"` : ""}/>`)
      .join("");
    return new SafeString(
      `<svg class="${escape(cls)}${draw ? " sig-draw" : ""}" viewBox="0 0 ${signature.width} ${signature.height}" fill="currentColor" role="img" aria-label="Signature: Hassan Omar"><title>Hassan Omar</title>${paths}</svg>`,
    );
  });
  env.addGlobal("year", () => new Date().getFullYear());
  env.addGlobal("now", () => new Date().toISOString());
  return env;
}

module.exports = { createEnv, cleanHtml, richTextOptions, asset };
