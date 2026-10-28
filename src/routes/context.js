const { dictionaries, isLocale, detectLocale } = require("../i18n");
const content = require("../content");
const config = require("../config");

const navItems = (t) => [
  { path: "/about", label: t.nav.about },
  { path: "/work", label: t.nav.work },
  { path: "/projects", label: t.nav.projects },
  { path: "/vision", label: t.nav.vision },
  { path: "/uda", label: t.nav.uda },
  { path: "/news", label: t.nav.news, also: "/media" },
  { path: "/events", label: t.nav.events },
];

/** Data every public template needs: locale, dictionary, site settings, navigation, SEO defaults. */
function baseContext(req, res) {
  const first = req.path.split("/")[1];
  const locale = isLocale(req.params?.locale) ? req.params.locale : isLocale(first) ? first : detectLocale(req);
  const t = dictionaries[locale];
  const rest = req.path.replace(/^\/(en|sw)(?=\/|$)/, "") || "";
  return {
    locale,
    t,
    site: content.getSite(locale),
    nav: navItems(t).map((item) => ({ ...item, active: rest.startsWith(item.path) || Boolean(item.also && rest.startsWith(item.also)) })),
    path: req.path,
    rest, // path without the locale prefix, used by the language switch and hreflang
    siteUrl: config.siteUrl,
    preview: res.locals.preview,
    meta: {},
  };
}

module.exports = { baseContext, navItems };
