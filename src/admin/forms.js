const { store } = require("../store");
const { cleanHtml } = require("../render");

/** Kenya (EAT) is UTC+3 all year: datetime-local inputs are read and shown in Kenya time. */
const EAT_MS = 3 * 3600 * 1000;
const toLocalInput = (iso) => (iso ? new Date(Date.parse(iso) + EAT_MS).toISOString().slice(0, 16) : "");
const fromLocalInput = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v || "")) return "";
  const d = new Date(`${v}:00+03:00`);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
};

const LIMITS = { text: 300, textarea: 3000, email: 200, url: 500, richtext: 200000 };

const clean = (v, max = 300) =>
  String(Array.isArray(v) ? v[0] : (v ?? ""))
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, max);

const isEmptyValue = (v) =>
  v === "" || v == null || (Array.isArray(v) && !v.length) || (typeof v === "object" && !Array.isArray(v) && Object.values(v).every(isEmptyValue));

/** Parses one field from the request body. Returns [value, errorMessage?]. */
function parseField(f, raw) {
  const max = LIMITS[f.type] || 300;
  const loc = (fn) => (f.localized ? { en: fn(raw?.en), sw: fn(raw?.sw) } : fn(raw));

  switch (f.type) {
    case "text":
    case "textarea":
      return [loc((v) => clean(v, max))];
    case "email":
      return [
        loc((v) => {
          const s = clean(v, max);
          return s && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s) ? "" : s;
        }),
      ];
    case "url": {
      const s = clean(raw, max);
      if (s && !/^https?:\/\/[^\s]+$/i.test(s)) return ["", `${f.label}: enter a full link starting with https://`];
      return [s];
    }
    case "richtext":
      return [loc((v) => cleanHtml(String(v ?? "").slice(0, max)))];
    case "select": {
      const s = clean(raw);
      return [f.options.some((o) => o.value === s) ? s : (f.default ?? f.options[0]?.value ?? "")];
    }
    case "number": {
      const n = Number(clean(raw));
      return [Number.isFinite(n) ? n : 0];
    }
    case "checkbox":
      return [raw === "on" || raw === "true" || (Array.isArray(raw) && raw.includes("on"))];
    case "date": {
      const s = clean(raw);
      return [/^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ""];
    }
    case "datetime":
      return [fromLocalInput(clean(raw))];
    case "office": {
      const slug = clean(raw);
      const allowed = new Set([...(f.extra || []).map((o) => o.value), ...store.all("offices").map((o) => o.slug), ""]);
      return [allowed.has(slug) ? slug : ""];
    }
    case "image":
    case "document": {
      const id = clean(raw);
      return [id && store.get(f.type === "image" ? "media" : "documents", id) ? id : ""];
    }
    case "images": {
      const ids = [].concat(raw || []).map((v) => clean(v));
      const known = new Set(store.all("media").map((m) => m.id));
      return [[...new Set(ids)].filter((id) => known.has(id))];
    }
    case "tags":
      return [[...new Set(clean(raw, 500).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean))].slice(0, 20)];
    case "list": {
      const rows = Object.values(raw || {}).map((r) => (f.localized ? { en: clean(r?.en), sw: clean(r?.sw) } : clean(r)));
      return [rows.filter((r) => !isEmptyValue(r)).slice(0, 30)];
    }
    case "group": {
      const rows = [];
      const errors = [];
      for (const row of Object.values(raw || {})) {
        const { data, errors: e } = parseFields(f.fields, row || {});
        // A row counts only when a text/link/image field has content (selects and numbers always have a value).
        const meaningful = f.fields.filter((x) => !["number", "select", "checkbox"].includes(x.type));
        if (meaningful.some((x) => !isEmptyValue(data[x.name]))) rows.push(data);
        errors.push(...e);
      }
      return [rows.slice(0, f.max || 50), errors[0]];
    }
    default:
      return [clean(raw)];
  }
}

/** Parses all fields (except slug) from a form body. */
function parseFields(fields, body) {
  const data = {};
  const errors = [];
  for (const f of fields) {
    if (f.type === "slug") continue;
    const [value, error] = parseField(f, body[f.name]);
    data[f.name] = value;
    if (error) errors.push(error);
    const empty = f.localized ? !value?.en : isEmptyValue(value);
    if (f.required && empty) errors.push(`${f.label}${f.localized ? " (English)" : ""} is required.`);
  }
  return { data, errors };
}

module.exports = { parseFields, toLocalInput, fromLocalInput, isEmptyValue };
