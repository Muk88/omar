const config = require("./config");

/** Image URL for social sharing: the 1200×630 JPEG when available, else the largest WebP ≤1600px. */
const shareImage = (img) => {
  if (!img) return undefined;
  if (img.og) return img.og;
  const v = (img.variants || []).filter((x) => x.w <= 1600).sort((a, b) => b.w - a.w)[0];
  return v ? v.src : img.src;
};

const abs = (path) => (path ? `${config.siteUrl}${path}` : undefined);

function person(site, image) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Hassan Omar Hassan",
    alternateName: "Hassan Omar",
    jobTitle: "Secretary General, United Democratic Alliance (UDA)",
    affiliation: { "@type": "PoliticalParty", name: "United Democratic Alliance", ...(site.partyUrl ? { url: site.partyUrl } : {}) },
    url: `${config.siteUrl}/en`,
    image: abs(shareImage(image)) || `${config.siteUrl}/images/og-default.jpg`,
    sameAs: site.socials.map((s) => s.url).filter((u) => /^https?:\/\//.test(u)),
  };
}

function article(post, locale) {
  return {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: post.title,
    description: post.excerpt || undefined,
    datePublished: post.date,
    dateModified: post.updatedAt,
    inLanguage: locale,
    image: abs(shareImage(post.image)) || `${config.siteUrl}/images/og-default.jpg`,
    author: { "@type": "Person", name: "Hassan Omar Hassan" },
    publisher: { "@type": "Person", name: "Hassan Omar Hassan" },
    mainEntityOfPage: `${config.siteUrl}/${locale}/news/${post.slug}`,
  };
}

function event(e, locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    description: e.summary || undefined,
    startDate: e.date,
    ...(e.endDate ? { endDate: e.endDate } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: e.venue || e.location, address: { "@type": "PostalAddress", addressLocality: e.location, addressCountry: "KE" } },
    image: abs(shareImage(e.image)) || `${config.siteUrl}/images/og-default.jpg`,
    organizer: { "@type": "Person", name: "Hassan Omar Hassan", url: `${config.siteUrl}/${locale}` },
    url: `${config.siteUrl}/${locale}/events/${e.slug}`,
  };
}

module.exports = { shareImage, person, article, event };
