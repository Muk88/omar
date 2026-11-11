const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");

async function generate() {
  const root = path.join(__dirname, "..");
  const srcImage = path.join(root, "public/images/hassan/hassan-omar-cutout.webp");

  // Head center is at x=403, y=170 in the 711x737 cutout
  // Extract a 440x440 region centered on his head and face
  const intermediate = await sharp(srcImage)
    .extract({ left: 180, top: 0, width: 440, height: 440 })
    .extend({ top: 25, bottom: 0, left: 12, right: 13, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  const destWebp = path.join(root, "public/images/hassan/logo-portrait.webp");
  const destPng = path.join(root, "public/images/hassan/logo-portrait.png");

  await sharp(intermediate)
    .resize(200, 200)
    .webp({ quality: 92 })
    .toFile(destWebp);

  await sharp(intermediate)
    .resize(200, 200)
    .png({ quality: 92 })
    .toFile(destPng);

  console.log("Created logo-portrait.webp and logo-portrait.png");

  // Also create icon.svg with the portrait embedded in the rounded card
  const b64 = fs.readFileSync(destPng).toString("base64");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <clipPath id="card"><rect width="64" height="64" rx="14"/></clipPath>
  <g clip-path="url(#card)">
    <rect width="64" height="64" fill="#008000"/>
    <image href="data:image/png;base64,${b64}" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid slice"/>
  </g>
</svg>
`;
  fs.writeFileSync(path.join(root, "public/icon.svg"), svg);
  console.log("Updated public/icon.svg");
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
