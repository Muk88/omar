import "server-only";
import { cache } from "react";
import { draftMode } from "next/headers";
import config from "@payload-config";
import { getPayload, type Where } from "payload";
import type { Locale } from "@/i18n/config";
import type * as CMS from "@/payload-types";
import type * as T from "./types";

/**
 * Content access layer: the only place pages read CMS data from.
 * Maps Payload documents into the view models in ./types.
 */

const payload = cache(() => getPayload({ config }));

/** True when a signed-in editor is previewing drafts (see /admin-preview). */
const isDraft = cache(async () => (await draftMode()).isEnabled);

type Rel<D> = number | D | null | undefined;
const obj = <D>(v: Rel<D>): D | undefined => (v && typeof v === "object" ? v : undefined);

/** Same-site media URLs become relative so next/image treats them as local files. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
const relative = (url: string) => (siteUrl && url.startsWith(siteUrl) ? url.slice(siteUrl.length) || "/" : url);

export const image = (m: Rel<CMS.Media>): T.ImageRef | undefined => {
  const media = obj(m);
  if (!media?.url) return undefined;
  return {
    src: relative(media.url),
    alt: media.alt ?? "",
    width: media.width ?? 1200,
    height: media.height ?? 800,
    blurDataURL: media.blurDataURL ?? undefined,
  };
};

const doc = (d: Rel<CMS.Document>): T.DocumentRef | undefined => {
  const file = obj(d);
  return file?.url ? { url: relative(file.url), title: file.title } : undefined;
};

export const youtubeId = (url?: string | null) =>
  url?.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1] ?? "";

const str = (v: string | null | undefined) => v ?? "";

// ---------- Globals ----------

export const getSiteSettings = cache(async (locale: Locale): Promise<T.SiteSettings> => {
  const s = await (await payload()).findGlobal({ slug: "site-settings", locale, depth: 1, draft: await isDraft() });
  return {
    phone: str(s.phone),
    email: str(s.email),
    mediaEmail: str(s.mediaEmail),
    address: str(s.address),
    mapEmbedUrl: str(s.mapEmbedUrl),
    whatsapp: str(s.whatsapp),
    socials: (s.socials ?? []).map((x) => ({ platform: x.platform as T.SocialPlatform, url: x.url, handle: x.handle ?? undefined })),
    publishedBy: str(s.publishedBy),
    partyUrl: str(s.partyUrl),
    profilePdf: doc(s.profilePdf),
    manifestoPdf: doc(s.manifestoPdf),
    pressKit: doc(s.pressKit),
  };
});

export const getHomeContent = cache(async (locale: Locale): Promise<T.HomeContent> => {
  const h = await (await payload()).findGlobal({ slug: "home", locale, depth: 1, draft: await isDraft() });
  return {
    hero: {
      eyebrow: str(h.eyebrow),
      name: "Hassan Omar Hassan",
      tagline: str(h.tagline),
      intro: str(h.intro),
      // Transparent cut-out: a blur placeholder would show as a rectangle.
      portrait: (() => {
        const img = image(h.portrait);
        return img && { ...img, blurDataURL: undefined };
      })(),
    },
    about: { heading: str(h.aboutHeading), body: str(h.aboutBody), image: image(h.aboutImage) },
    keyNumbers: (h.keyNumbers ?? []).map((k) => ({ value: k.value, prefix: k.prefix ?? undefined, suffix: k.suffix ?? undefined, label: k.label })),
    featuredVideo: { youtubeId: youtubeId(h.youtubeUrl), title: str(h.videoTitle) },
    videoThumb: image(h.videoThumb),
  };
});

export const getAboutContent = cache(async (locale: Locale): Promise<T.AboutContent> => {
  const a = await (await payload()).findGlobal({ slug: "about", locale, depth: 1, draft: await isDraft() });
  return {
    intro: str(a.intro),
    portrait: image(a.portrait),
    biography: a.biography,
    values: (a.values ?? []).map((v) => ({ title: v.title, text: str(v.text) })),
    personalStory: a.personalStory,
    storyImage: image(a.storyImage),
  };
});

export const getPartyContent = cache(async (locale: Locale): Promise<T.PartyContent> => {
  const p = await (await payload()).findGlobal({ slug: "party", locale, depth: 1, draft: await isDraft() });
  return {
    intro: str(p.intro),
    image: image(p.image),
    role: p.role,
    agenda: (p.agenda ?? []).map((a) => ({ title: a.title, text: str(a.text) })),
  };
});

// ---------- Collections ----------

const mapPost = (p: CMS.Post): T.Post => ({
  slug: str(p.slug),
  title: p.title,
  excerpt: str(p.excerpt),
  category: p.category,
  tags: p.tags ?? [],
  date: p.publishedAt,
  image: image(p.coverImage),
  content: p.content,
});

const mapEvent = (e: CMS.Event): T.EventItem => ({
  slug: str(e.slug),
  title: e.title,
  summary: str(e.summary),
  date: e.startDate,
  endDate: e.endDate ?? undefined,
  location: [e.location?.venue, e.location?.town].filter(Boolean).join(", "),
  venue: e.location?.venue ?? undefined,
  mapUrl: e.location?.mapUrl ?? undefined,
  scope: (e.scope ?? "mombasa") as T.EventItem["scope"],
  image: image(e.image),
  description: e.description,
});

const mapProject = (p: CMS.Project): T.Project => ({
  slug: str(p.slug),
  title: p.title,
  summary: str(p.summary),
  category: p.category,
  status: p.status,
  goal: str(p.goal),
  location: str(p.location),
  image: image(p.coverImage),
  impact: p.impact,
  gallery: (p.gallery ?? []).map((g) => image(g)).filter((g): g is T.ImageRef => Boolean(g)),
});

const publishedFilter: Where = { _status: { equals: "published" } };
/** Published only, unless an editor is previewing drafts. */
const visibility = async (): Promise<{ where: Where[]; draft: boolean }> =>
  (await isDraft()) ? { where: [], draft: true } : { where: [publishedFilter], draft: false };

export const getPosts = cache(async (locale: Locale, opts: { featured?: boolean; limit?: number; category?: string } = {}) => {
  const v = await visibility();
  const where: Where = { and: [...v.where, ...(opts.featured ? [{ featured: { equals: true } }] : []), ...(opts.category ? [{ category: { equals: opts.category } }] : [])] };
  const res = await (await payload()).find({ collection: "posts", locale, depth: 1, where, draft: v.draft, sort: "-publishedAt", limit: opts.limit ?? 100 });
  return res.docs.map(mapPost);
});

export const getPost = cache(async (locale: Locale, slug: string) => {
  const v = await visibility();
  const res = await (await payload()).find({ collection: "posts", locale, depth: 1, where: { and: [...v.where, { slug: { equals: slug } }] }, draft: v.draft, limit: 1 });
  return res.docs[0] ? mapPost(res.docs[0]) : undefined;
});

export const getEvents = cache(async (locale: Locale, when: "upcoming" | "past" | "all" = "all", limit = 100) => {
  const now = new Date().toISOString();
  const time: Where[] = when === "upcoming" ? [{ startDate: { greater_than_equal: now } }] : when === "past" ? [{ startDate: { less_than: now } }] : [];
  const v = await visibility();
  const res = await (await payload()).find({
    collection: "events",
    locale,
    depth: 1,
    draft: v.draft,
    where: { and: [...v.where, ...time] },
    sort: when === "past" ? "-startDate" : "startDate",
    limit,
  });
  return res.docs.map(mapEvent);
});

export const getEvent = cache(async (locale: Locale, slug: string) => {
  const v = await visibility();
  const res = await (await payload()).find({ collection: "events", locale, depth: 1, where: { and: [...v.where, { slug: { equals: slug } }] }, draft: v.draft, limit: 1 });
  return res.docs[0] ? mapEvent(res.docs[0]) : undefined;
});

export const getProjects = cache(async (locale: Locale) => {
  const v = await visibility();
  const res = await (await payload()).find({ collection: "projects", locale, depth: 1, where: { and: v.where }, draft: v.draft, sort: "-createdAt", limit: 100 });
  return res.docs.map(mapProject);
});

export const getProject = cache(async (locale: Locale, slug: string) => {
  const v = await visibility();
  const res = await (await payload()).find({ collection: "projects", locale, depth: 1, where: { and: [...v.where, { slug: { equals: slug } }] }, draft: v.draft, limit: 1 });
  return res.docs[0] ? mapProject(res.docs[0]) : undefined;
});

export const getPillars = cache(async (locale: Locale, featuredOnly = false) => {
  const res = await (await payload()).find({
    collection: "pillars",
    locale,
    depth: 0,
    where: featuredOnly ? { featured: { equals: true } } : {},
    sort: "order",
    limit: 50,
  });
  return res.docs.map((p): T.VisionPillar => ({ slug: str(p.slug), title: p.title, summary: str(p.summary), icon: str(p.icon), body: p.body, featured: Boolean(p.featured) }));
});

export const getTimeline = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: "timeline", locale, depth: 1, sort: "order", limit: 100 });
  return res.docs.map(
    (t): T.TimelineItem => ({
      id: String(t.id),
      title: t.title,
      period: t.period,
      role: t.role,
      description: str(t.description),
      highlights: (t.highlights ?? []).map((h) => h.text),
      image: image(t.image),
    }),
  );
});

export const getGallery = cache(async (locale: Locale) => {
  const res = await (await payload()).find({ collection: "gallery", locale, depth: 1, sort: "-date", limit: 200 });
  return res.docs.map(
    (g): T.GalleryItem => ({
      id: String(g.id),
      type: g.type,
      image: image(g.image),
      youtubeId: youtubeId(g.youtubeUrl) || undefined,
      caption: g.caption,
      album: g.album ?? undefined,
    }),
  );
});

export const getPressLinks = cache(async () => {
  const res = await (await payload()).find({ collection: "press-links", depth: 0, sort: "-date", limit: 100 });
  return res.docs.map((p): T.PressLink => ({ id: String(p.id), title: p.title, outlet: p.outlet, url: p.url, date: p.date ?? undefined }));
});

/** Slugs for static generation of detail pages. */
export const getSlugs = async (collection: "posts" | "events" | "projects") => {
  const res = await (await payload()).find({ collection, depth: 0, where: publishedFilter, limit: 500, select: { slug: true } });
  return res.docs.map((d) => d.slug).filter((s): s is string => Boolean(s));
};

export const getLegal = cache(async (locale: Locale) => {
  const l = await (await payload()).findGlobal({ slug: "legal", locale, depth: 0 });
  return { lastUpdated: l.lastUpdated ?? undefined, privacy: l.privacy, terms: l.terms, cookies: l.cookies };
});
