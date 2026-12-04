const fs = require("node:fs");
const path = require("node:path");

function buildIco(pngBuffers, sizes) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: 1 = icon
  header.writeUInt16LE(pngBuffers.length, 4);

  const entries = [];
  let offset = 6 + 16 * pngBuffers.length;
  for (let i = 0; i < pngBuffers.length; i++) {
    const size = sizes[i];
    const buf = pngBuffers[i];
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0);
    entry.writeUInt8(size >= 256 ? 0 : size, 1);
    entry.writeUInt8(0, 2); // color palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += buf.length;
  }

  return Buffer.concat([header, ...entries, ...pngBuffers]);
}

async function generate() {
  const root = path.join(__dirname, "..");
  const force = process.argv.includes("--force");
  const destWebp = path.join(root, "public/images/hassan/logo-portrait.webp");
  const destPng = path.join(root, "public/images/hassan/logo-portrait.png");
  const destSvg = path.join(root, "public/icon.svg");
  const destIco = path.join(root, "public/favicon.ico");
  const dest16 = path.join(root, "public/favicon-16x16.png");
  const dest32 = path.join(root, "public/favicon-32x32.png");
  const destApple = path.join(root, "public/apple-touch-icon.png");

  if (!force && [destWebp, destPng, destSvg, destIco, dest16, dest32, destApple].every((f) => fs.existsSync(f))) {
    console.log("Pre-built logo portrait and favicons already exist; skipping generation.");
    return;
  }

  let sharp;
  try {
    sharp = require("sharp");
  } catch {
    console.log("Sharp not available; using existing logo assets.");
    return;
  }

  const srcImage = path.join(root, "public/images/hassan/hassan-omar-cutout.webp");
  if (!fs.existsSync(srcImage)) {
    console.log("Source cutout image not found; skipping.");
    return;
  }

  // Head center is at x=403, y=170 in the 711x737 cutout
  // Extract a 440x440 region centered on his head and face
  const intermediate = await sharp(srcImage)
    .extract({ left: 180, top: 0, width: 440, height: 440 })
    .extend({ top: 25, bottom: 0, left: 12, right: 13, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp(intermediate)
    .resize(200, 200)
    .webp({ quality: 92 })
    .toFile(destWebp);

  await sharp(intermediate)
    .resize(200, 200)
    .png({ quality: 92 })
    .toFile(destPng);

  console.log("Created logo-portrait.webp and logo-portrait.png");

  const portraitBuf = fs.readFileSync(destPng);
  const badgePngFor = async (size) => {
    const rx = Math.max(2, Math.round((14 / 64) * size));
    const portraitResized = await sharp(portraitBuf)
      .resize(size, size, { fit: "cover", position: "north" })
      .toBuffer();
    const bg = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#008000"/></svg>`,
    );
    const mask = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${rx}" ry="${rx}" fill="#ffffff"/></svg>`,
    );
    const composited = await sharp(bg)
      .composite([{ input: portraitResized, top: 0, left: 0 }])
      .png()
      .toBuffer();
    return sharp(composited)
      .composite([{ input: mask, blend: "dest-in" }])
      .png()
      .toBuffer();
  };

  const [png16, png32, png48, png180] = await Promise.all([
    badgePngFor(16),
    badgePngFor(32),
    badgePngFor(48),
    badgePngFor(180),
  ]);

  fs.writeFileSync(dest16, png16);
  fs.writeFileSync(dest32, png32);
  fs.writeFileSync(destApple, png180);
  fs.writeFileSync(destIco, buildIco([png16, png32, png48], [16, 32, 48]));
  console.log("Updated public/favicon.ico, public/favicon-16x16.png, public/favicon-32x32.png, and public/apple-touch-icon.png");

  const b64 = portraitBuf.toString("base64");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <clipPath id="card"><rect width="64" height="64" rx="14"/></clipPath>
  <g clip-path="url(#card)">
    <rect width="64" height="64" fill="#008000"/>
    <image href="data:image/png;base64,${b64}" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid slice"/>
  </g>
</svg>
`;
  fs.writeFileSync(destSvg, svg);
  console.log("Updated public/icon.svg");
}

generate().catch((err) => {
  console.warn("Logo portrait note:", err.message);
});
