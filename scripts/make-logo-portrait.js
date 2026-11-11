const fs = require("node:fs");
const path = require("node:path");

async function generate() {
  const root = path.join(__dirname, "..");
  const destWebp = path.join(root, "public/images/hassan/logo-portrait.webp");
  const destPng = path.join(root, "public/images/hassan/logo-portrait.png");
  const destSvg = path.join(root, "public/icon.svg");

  if (fs.existsSync(destWebp) && fs.existsSync(destPng) && fs.existsSync(destSvg)) {
    console.log("Pre-built logo portrait already exists; skipping generation.");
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

  const b64 = fs.readFileSync(destPng).toString("base64");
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
