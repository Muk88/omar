/**
 * Build step: turns "Hassan Omar" in a handwriting font into vector paths (src/signature.json),
 * one path per letter so the site can "write" the signature with a stroke animation.
 * Visitors never download the font.
 */
const fs = require("node:fs");
const path = require("node:path");
const opentype = require("opentype.js");

const root = path.join(__dirname, "..");
const font = opentype.parse(fs.readFileSync(path.join(root, "node_modules/@fontsource/mrs-saint-delafield/files/mrs-saint-delafield-latin-400-normal.woff")).buffer);

const text = "Hassan Omar";
const size = 120;
const scale = size / font.unitsPerEm;
const extra = { s: 70, " ": 120 }; // extra spacing (font units) so "ss" stays readable
let x = 0;
const glyphs = [];
for (const ch of text) {
  const g = font.charToGlyph(ch);
  if (ch !== " ") glyphs.push(g.getPath(x, size, size));
  x += (g.advanceWidth + (extra[ch] || 0)) * scale;
}
// Normalise to a tight box
const boxes = glyphs.map((p) => p.getBoundingBox());
const x1 = Math.min(...boxes.map((b) => b.x1)), y1 = Math.min(...boxes.map((b) => b.y1));
const x2 = Math.max(...boxes.map((b) => b.x2)), y2 = Math.max(...boxes.map((b) => b.y2));
const pad = 4;
const shift = (p) => {
  p.commands.forEach((c) => {
    for (const k of ["x", "x1", "x2"]) if (k in c) c[k] += -x1 + pad;
    for (const k of ["y", "y1", "y2"]) if (k in c) c[k] += -y1 + pad;
  });
  return p.toPathData(1);
};
const out = { text, width: Math.ceil(x2 - x1 + pad * 2), height: Math.ceil(y2 - y1 + pad * 2), paths: glyphs.map(shift) };
fs.writeFileSync(path.join(root, "src/signature.json"), JSON.stringify(out));
console.log(`signature: ${out.width}×${out.height}, ${out.paths.length} letters`);
