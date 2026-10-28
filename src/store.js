const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const config = require("./config");

/**
 * Tiny JSON-file data store. One file per collection in data/, written atomically
 * (temp file + rename) with a .bak copy of the previous version.
 * Files are re-read when they change on disk, so several app processes stay in sync.
 */
class Store {
  constructor(dir) {
    this.dir = dir;
    this.cache = new Map();
    fs.mkdirSync(dir, { recursive: true });
  }

  file(name) {
    return path.join(this.dir, `${name}.json`);
  }

  read(name, fallback) {
    const file = this.file(name);
    let stat;
    try {
      stat = fs.statSync(file);
    } catch {
      return structuredClone(fallback);
    }
    const hit = this.cache.get(name);
    if (!hit || hit.mtimeMs !== stat.mtimeMs || hit.size !== stat.size) {
      this.cache.set(name, { mtimeMs: stat.mtimeMs, size: stat.size, data: JSON.parse(fs.readFileSync(file, "utf8")) });
    }
    return structuredClone(this.cache.get(name).data);
  }

  write(name, data) {
    const file = this.file(name);
    const tmp = `${file}.${process.pid}.tmp`;
    if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
    fs.renameSync(tmp, file);
    this.cache.delete(name);
  }

  // ----- collections (arrays of documents with an id) -----
  all(name) {
    return this.read(name, []);
  }

  get(name, id) {
    return this.all(name).find((d) => d.id === id);
  }

  findBy(name, key, value) {
    return this.all(name).find((d) => d[key] === value);
  }

  insert(name, doc) {
    const list = this.all(name);
    const now = new Date().toISOString();
    const created = { id: Store.id(), ...doc, createdAt: now, updatedAt: now };
    list.push(created);
    this.write(name, list);
    return created;
  }

  update(name, id, patch) {
    const list = this.all(name);
    const i = list.findIndex((d) => d.id === id);
    if (i === -1) return undefined;
    list[i] = { ...list[i], ...patch, id, updatedAt: new Date().toISOString() };
    this.write(name, list);
    return list[i];
  }

  remove(name, id) {
    const list = this.all(name);
    const next = list.filter((d) => d.id !== id);
    if (next.length !== list.length) this.write(name, next);
    return next.length !== list.length;
  }

  // ----- singletons (one object per file, e.g. site settings) -----
  getDoc(name) {
    return this.read(name, {});
  }

  setDoc(name, data) {
    this.write(name, { ...data, updatedAt: new Date().toISOString() });
  }

  static id() {
    return crypto.randomBytes(8).toString("base64url");
  }
}

const store = new Store(config.dataDir);
module.exports = { Store, store };
