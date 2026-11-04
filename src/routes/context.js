const { dictionaries, isLocale, detectLocale } = require("../i18n");
const content = require("../content");
const config = require("../config");

/**
 * Main menu: Home, About, then one item per office held (current offices first), then Agenda, Blog, Gallery.
 * Contact Us is the button on the right.
 */
function buildNav(t, locale, rest) {
  const is = (path, also = []) => (path === "" ? rest === "" : [path, ...also].some((p) => rest === p || rest.startsWith(`${p}/`)));
  const offices = content.getOffices(locale).map((o) => ({ path: `/${o.slug}`, label: o.navLabel, period: o.period, current: o.status === "current", active: is(`/${o.slug}`) }));
  return {
    before: [
      { path: "", label: t.nav.home, active: is("") },
      { path: "/about", label: t.nav.about, active: is("/about") },
    ],
    offices,
    after: [
      { path: "/agenda", label: t.nav.agenda, active: is("/agenda") },
      { path: "/blog", label: t.nav.blog, active: is("/blog") },
      { path: "/gallery", label: t.nav.gallery, active: is("/gallery") },
    ],
    footer: [
      { path: "/events", label: t.nav.events },
      { path: "/projects", label: t.nav.projects },
    ],
  };
}

/** Data every public template needs: locale, dictionary, site settings, navigation, SEO defaults. */
function baseContext(req, res) {
  const first = req.path.split("/")[1];
  const locale = isLocale(req.params?.locale) ? req.params.locale : isLocale(first) ? first : detectLocale(req);
  const t = dictionaries[locale];
  const rest = (req.path.replace(/^\/(en|sw)(?=\/|$)/, "") || "").replace(/\/$/, "");
  return {
    locale,
    t,
    site: content.getSite(locale),
    nav: buildNav(t, locale, rest),
    path: req.path,
    rest, // path without the locale prefix, used by the language switch and hreflang
    siteUrl: config.siteUrl,
    preview: res.locals.preview,
    meta: {},
  };
}

module.exports = { baseContext };
