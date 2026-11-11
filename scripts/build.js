const fs = require("node:fs");
const path = require("node:path");
const { execSync } = require("node:child_process");

const root = path.join(__dirname, "..");

console.log("[build] Starting build step...");

// 1. Assets (fonts, trix, icons)
try {
  const copyAssets = require("./copy-assets");
  if (typeof copyAssets === "function") {
    copyAssets();
  }
} catch (err) {
  console.warn("[build] Asset copy warning:", err.message);
}

// 2. Logo portrait
try {
  const destWebp = path.join(root, "public/images/hassan/logo-portrait.webp");
  const destPng = path.join(root, "public/images/hassan/logo-portrait.png");
  if (fs.existsSync(destWebp) && fs.existsSync(destPng)) {
    console.log("[build] Pre-built logo portrait found.");
  } else {
    require("./make-logo-portrait");
  }
} catch (err) {
  console.warn("[build] Logo portrait note:", err.message);
}

// 3. Tailwind CSS
const siteCss = path.join(root, "public/css/site.css");
try {
  const tailwindSample = path.join(root, "node_modules/@tailwindcss/cli");
  if (fs.existsSync(tailwindSample)) {
    console.log("[build] Compiling Tailwind CSS...");
    execSync("npx @tailwindcss/cli -i styles/site.css -o public/css/site.css --minify", {
      cwd: root,
      stdio: "inherit",
    });
  } else if (fs.existsSync(siteCss)) {
    console.log("[build] Tailwind CLI not in node_modules; using committed pre-built public/css/site.css.");
  } else {
    console.error("[build] No tailwind compiler or site.css found.");
    process.exit(1);
  }
} catch (err) {
  if (fs.existsSync(siteCss)) {
    console.log("[build] Tailwind compilation failed/skipped; using committed pre-built public/css/site.css.");
  } else {
    console.error("[build] Tailwind build error:", err.message);
    process.exit(1);
  }
}

console.log("[build] Build completed successfully.");
