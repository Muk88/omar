const en = require("../locales/en.json");
const sw = require("../locales/sw.json");

const locales = ["en", "sw"];
const defaultLocale = "en";
const dictionaries = { en, sw };
const intlLocale = { en: "en-KE", sw: "sw-KE" };
const TZ = "Africa/Nairobi";

const isLocale = (v) => locales.includes(v);

/** Picks the visitor's language for un-prefixed URLs: saved choice, then browser language. */
const detectLocale = (req) => {
  const saved = /(?:^|;\s*)lang=(\w+)/.exec(req.headers.cookie || "")?.[1];
  if (isLocale(saved)) return saved;
  return (req.headers["accept-language"] || "").toLowerCase().startsWith("sw") ? "sw" : defaultLocale;
};

/** Localized field value ({ en, sw }) with English fallback. Plain strings pass through. */
const tr = (value, locale) => {
  if (value && typeof value === "object" && !Array.isArray(value)) return value[locale] || value.en || "";
  return value ?? "";
};

const formatDate = (iso, locale, opts = { dateStyle: "long" }) => {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(intlLocale[locale] || "en-KE", { timeZone: TZ, ...opts }).format(d);
};

module.exports = { locales, defaultLocale, dictionaries, isLocale, detectLocale, tr, formatDate, TZ };
