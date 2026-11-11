/**
 * Build-time asset copy: fonts, Trix editor files and icon SVGs.
 * If dev packages are omitted in production (e.g. Vercel with NODE_ENV=production),
 * it skips missing files cleanly since all outputs are already committed in git.
 */
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const nm = (p) => path.join(root, "node_modules", p);

function copyAssets() {
  // 1. Fonts (latin subset, woff2)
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

  let copiedFonts = 0;
  for (const [src, dest] of fonts) {
    const srcPath = nm(src);
    if (fs.existsSync(srcPath)) {
      fs.mkdirSync(path.join(root, "public/fonts"), { recursive: true });
      fs.copyFileSync(srcPath, path.join(root, "public/fonts", dest));
      copiedFonts++;
    }
  }
  if (copiedFonts > 0) {
    console.log(`Copied ${copiedFonts} font file(s) to public/fonts/`);
  } else if (fs.existsSync(path.join(root, "public/fonts/inter-400.woff2"))) {
    console.log("Dev font packages not installed; using pre-built public/fonts/.");
  } else {
    console.warn("Warning: No fonts found in node_modules or public/fonts/.");
  }

  // 2. Trix rich-text editor (admin only)
  const trixJs = nm("trix/dist/trix.umd.min.js");
  const trixCss = nm("trix/dist/trix.css");
  if (fs.existsSync(trixJs) && fs.existsSync(trixCss)) {
    fs.mkdirSync(path.join(root, "public/vendor/trix"), { recursive: true });
    fs.copyFileSync(trixJs, path.join(root, "public/vendor/trix/trix.umd.min.js"));
    fs.copyFileSync(trixCss, path.join(root, "public/vendor/trix/trix.css"));
    console.log("Copied Trix editor files to public/vendor/trix/");
  } else if (fs.existsSync(path.join(root, "public/vendor/trix/trix.umd.min.js"))) {
    console.log("Using pre-built public/vendor/trix/ assets.");
  }

  // 3. Icons: only the ones the templates use, as { name: "<svg inner markup>" }
  const icons = `arrow-right arrow-left chevron-down arrow-up-right map-pin phone mail calendar-days calendar-plus clock play menu x circle-check
download chevron-left chevron-right external-link newspaper list link check briefcase anchor heart-pulse graduation-cap droplets
users building-2 palmtree shield message-square target flag tag send circle-alert eye log-out image file-text inbox settings
layout-dashboard plus trash-2 pencil upload user house search`.split(/\s+/);

  const sampleIcon = nm("lucide-static/icons/arrow-right.svg");
  if (fs.existsSync(sampleIcon)) {
    const out = {};
    for (const name of icons) {
      const iconFile = nm(`lucide-static/icons/${name}.svg`);
      if (fs.existsSync(iconFile)) {
        const svg = fs.readFileSync(iconFile, "utf8");
        out[name] = svg
          .replace(/^[\s\S]*?<svg[^>]*>/, "")
          .replace(/<\/svg>[\s\S]*$/, "")
          .replace(/\s*\n\s*/g, "")
          .trim();
      }
    }
    fs.writeFileSync(path.join(root, "src/icons.json"), JSON.stringify(out, null, 0));
    console.log("Extracted Lucide icons to src/icons.json.");
  } else if (fs.existsSync(path.join(root, "src/icons.json"))) {
    console.log("Using pre-built src/icons.json.");
  }
}

if (require.main === module) {
  copyAssets();
}

module.exports = copyAssets;
