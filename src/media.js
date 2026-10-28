const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const config = require("./config");
const { tr } = require("./i18n");

/** sharp is optional: some shared hosts cannot load it. Without it, originals are served as uploaded. */
let sharp = null;
try {
  sharp = require("sharp");
} catch {
  console.warn("[media] sharp not available: images will not be resized or converted.");
}

const WIDTHS = [480, 960, 1600];
const IMAGE_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/avif": ".avif", "image/gif": ".gif" };
const DOC_TYPES = { "application/pdf": ".pdf", "application/zip": ".zip" };

const safeName = (name) =>
  path
    .parse(name)
    .name.toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) || "file";

/**
 * Writes an uploaded image plus WebP variants (480/960/1600 px) and a tiny blur placeholder.
 * @param {Buffer} buffer  @param {string} originalName  @param {string} destDir absolute folder under public/
 * @returns media record fields (paths are public URLs)
 */
async function processImage(buffer, originalName, destDir, publicBase) {
  fs.mkdirSync(destDir, { recursive: true });
  const base = `${safeName(originalName)}-${crypto.randomBytes(3).toString("hex")}`;
  if (!sharp) {
    const ext = path.extname(originalName).toLowerCase() || ".jpg";
    fs.writeFileSync(path.join(destDir, base + ext), buffer);
    return { src: `${publicBase}/${base}${ext}`, width: 1200, height: 800, variants: [], blur: "" };
  }
  const img = sharp(buffer, { failOn: "error" }).rotate(); // respect camera orientation
  const meta = await img.metadata();
  const width = meta.autoOrient?.width ?? meta.width;
  const height = meta.autoOrient?.height ?? meta.height;
  const hasAlpha = Boolean(meta.hasAlpha);

  // Main file: WebP, at most 2400px wide.
  const mainName = `${base}.webp`;
  const main = await img.clone().resize({ width: Math.min(width, 2400), withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(destDir, mainName));

  const variants = [];
  for (const w of WIDTHS) {
    if (w >= main.width) continue;
    const name = `${base}-${w}.webp`;
    await img.clone().resize({ width: w }).webp({ quality: 78 }).toFile(path.join(destDir, name));
    variants.push({ w, src: `${publicBase}/${name}` });
  }
  variants.push({ w: main.width, src: `${publicBase}/${mainName}` });

  const blur = hasAlpha ? "" : `data:image/webp;base64,${(await img.clone().resize(16).webp({ quality: 40 }).toBuffer()).toString("base64")}`;
  // 1200×630 JPEG for link previews (WhatsApp, X, Facebook handle JPEG most reliably).
  const ogName = `${base}-og.jpg`;
  await img.clone().resize(1200, 630, { fit: "cover", position: "attention" }).flatten({ background: "#f4f8f3" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(destDir, ogName));
  return { src: `${publicBase}/${mainName}`, width: main.width, height: main.height, variants, blur, og: `${publicBase}/${ogName}` };
}

/** Stores an uploaded image in public/uploads/YYYY/MM. */
async function saveUpload(file) {
  if (!IMAGE_TYPES[file.mimetype]) throw new Error("Unsupported image type");
  const now = new Date();
  const sub = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, "0")}`;
  return processImage(file.buffer, file.originalname, path.join(config.uploadsDir, sub), `/uploads/${sub}`);
}

/** Stores a PDF/ZIP document in public/uploads/documents. */
function saveDocument(file) {
  const ext = DOC_TYPES[file.mimetype];
  if (!ext) throw new Error("Unsupported document type");
  // Check the file really is what it claims (magic bytes).
  const magic = file.buffer.subarray(0, 4).toString("latin1");
  if ((ext === ".pdf" && magic !== "%PDF") || (ext === ".zip" && !magic.startsWith("PK"))) throw new Error("File content does not match its type");
  const dir = path.join(config.uploadsDir, "documents");
  fs.mkdirSync(dir, { recursive: true });
  const name = `${safeName(file.originalname)}-${crypto.randomBytes(3).toString("hex")}${ext}`;
  fs.writeFileSync(path.join(dir, name), file.buffer);
  return { src: `/uploads/documents/${name}`, size: file.size, mimetype: file.mimetype };
}

/** Deletes a media record's files (only inside public/uploads). */
function deleteFiles(record) {
  const urls = [record.src, record.og, ...(record.variants || []).map((v) => v.src)];
  for (const url of new Set(urls)) {
    if (!url?.startsWith("/uploads/")) continue;
    const file = path.join(config.root, "public", url);
    if (file.startsWith(config.uploadsDir)) fs.rmSync(file, { force: true });
  }
}

/** Media record → view model used by templates. */
const toImage = (record, locale) =>
  record && {
    src: record.src,
    alt: tr(record.alt, locale),
    width: record.width || 1200,
    height: record.height || 800,
    blur: record.blur || "",
    srcset: (record.variants || []).map((v) => `${v.src} ${v.w}w`).join(", "),
    og: record.og || "",
    variants: record.variants || [],
  };

module.exports = { processImage, saveUpload, saveDocument, deleteFiles, toImage, IMAGE_TYPES, DOC_TYPES, hasSharp: Boolean(sharp) };
