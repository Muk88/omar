/**
 * Build-time asset copy (run on your computer, not on cPanel): fonts, Trix editor files and icon SVGs.
 * Output is committed, so the server never needs these dev packages.
 */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const nm = (p) => path.join(root, "node_modules", p);

// Fonts (latin subset, woff2)
const fonts = [
  ["@fontsource/inter/files/inter-latin-400-normal.woff2", "inter-400.woff2"],
  ["@fontsource/inter/files/inter-latin-500-normal.woff2", "inter-500.woff2"],
  ["@fontsource/inter/files/inter-latin-600-normal.woff2", "inter-600.woff2"],
  ["@fontsource/inter/files/inter-latin-700-normal.woff2", "inter-700.woff2"],
  ["@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-300-normal.woff2", "jakarta-300.woff2"],
  ["@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2", "jakarta-600.woff2"],
  ["@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff2", "jakarta-700.woff2"],
  ["@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-800-normal.woff2", "jakarta-800.woff2"],
  ["@fontsource/anton/files/anton-latin-400-normal.woff2", "anton-400.woff2"],
];
fs.mkdirSync(path.join(root, "public/fonts"), { recursive: true });
for (const [src, dest] of fonts) fs.copyFileSync(nm(src), path.join(root, "public/fonts", dest));

// Trix rich-text editor (admin only)
fs.mkdirSync(path.join(root, "public/vendor/trix"), { recursive: true });
fs.copyFileSync(nm("trix/dist/trix.umd.min.js"), path.join(root, "public/vendor/trix/trix.umd.min.js"));
fs.copyFileSync(nm("trix/dist/trix.css"), path.join(root, "public/vendor/trix/trix.css"));

// Icons: only the ones the templates use, as { name: "<svg inner markup>" }
const icons = `arrow-right arrow-left chevron-down arrow-up-right map-pin phone mail calendar-days calendar-plus clock play menu x circle-check
download chevron-left chevron-right external-link newspaper list link check briefcase anchor heart-pulse graduation-cap droplets
users building-2 palmtree shield message-square target flag tag send circle-alert eye log-out image file-text inbox settings
layout-dashboard plus trash-2 pencil upload user house search`.split(/\s+/);
const out = {};
for (const name of icons) {
  const svg = fs.readFileSync(nm(`lucide-static/icons/${name}.svg`), "utf8");
  out[name] = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>[\s\S]*$/, "").replace(/\s*\n\s*/g, "").trim();
}
fs.writeFileSync(path.join(root, "src/icons.json"), JSON.stringify(out, null, 0));
console.log(`Copied ${fonts.length} fonts, Trix, ${icons.length} icons.`);
