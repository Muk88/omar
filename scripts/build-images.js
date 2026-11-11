/**
 * Local build step (needs sharp): WebP variants + blur placeholders for the official photos in
 * public/images/hassan, a manifest the seed reads, and the default social-share image.
 * Output is committed, so the server never needs sharp for these.
 */
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

const root = path.join(__dirname, "..");
const dir = path.join(root, "public/images/hassan");
const out = path.join(dir, "v");
fs.mkdirSync(out, { recursive: true });

(async () => {
  const manifest = {};
  for (const file of fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))) {
    const name = path.parse(file).name;
    const img = sharp(path.join(dir, file));
    const meta = await img.metadata();
    const variants = [];
    for (const w of [480, 960, 1600]) {
      if (w >= meta.width) continue;
      const v = `${name}-${w}.webp`;
      await img.clone().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(out, v));
      variants.push({ w, src: `/images/hassan/v/${v}` });
    }
    const full = `${name}.webp`;
    await img.clone().webp({ quality: 82 }).toFile(path.join(out, full));
    variants.push({ w: meta.width, src: `/images/hassan/v/${full}` });
    const blur = meta.hasAlpha ? "" : `data:image/webp;base64,${(await img.clone().resize(16).webp({ quality: 40 }).toBuffer()).toString("base64")}`;
    const og = `${name}-og.jpg`;
    await img.clone().resize(1200, 630, { fit: "cover", position: "attention" }).flatten({ background: "#f4f8f3" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(out, og));
    manifest[file] = { src: `/images/hassan/v/${full}`, width: meta.width, height: meta.height, variants, blur, og: `/images/hassan/v/${og}` };
  }
  fs.writeFileSync(path.join(dir, "manifest.json"), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(root, "src/manifest.json"), JSON.stringify(manifest, null, 2));
  fs.writeFileSync(path.join(root, "seed/manifest.json"), JSON.stringify(manifest, null, 2));

  // Default share image (1200×630) for WhatsApp, X and Facebook previews.
  const cut = await sharp(path.join(dir, "hassan-omar-cutout.webp")).resize({ height: 600 }).toBuffer();
  const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#008000"/><stop offset="1" stop-color="#023d10"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="760" y="110" width="420" height="420" rx="60" fill="#f5a623" transform="rotate(-8 970 320)"/>
    <text x="70" y="250" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" font-size="92" fill="#ffffff">HASSAN</text>
    <text x="70" y="350" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" font-size="92" fill="#f5a623">OMAR</text>
    <text x="72" y="420" font-family="DejaVu Sans, Arial, sans-serif" font-weight="bold" font-size="30" fill="#ffffff">UDA Secretary General</text>
    <text x="72" y="462" font-family="DejaVu Sans, Arial, sans-serif" font-size="30" fill="#ffffff" fill-opacity="0.85">Mombasa Governor 2027</text>
  </svg>`);
  await sharp(bg).composite([{ input: cut, left: 640, top: 30 }]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(root, "public/images/og-default.jpg"));

  // Favicon (SVG) — HO monogram
  fs.writeFileSync(
    path.join(root, "public/icon.svg"),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#008000"/><text x="32" y="43" text-anchor="middle" font-family="Arial, sans-serif" font-weight="bold" font-size="30" fill="#fff">H<tspan fill="#f5a623">O</tspan></text></svg>`,
  );
  console.log("Images built:", Object.keys(manifest).length, "photos + og-default.jpg + icon.svg");
})();
