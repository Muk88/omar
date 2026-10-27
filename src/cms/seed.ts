import path from "node:path";
import type { CollectionSlug, Payload } from "payload";
import * as s from "@/content/seed";
import { toRichText } from "./richtext";

const wiped: CollectionSlug[] = ["posts", "events", "projects", "timeline", "pillars", "gallery", "press-links", "media"];

/** Replaces all content (not users) with the starter content. Development use only. */
export async function seed(payload: Payload) {
  for (const collection of wiped) await payload.delete({ collection, where: { id: { exists: true } } });

  const media = {} as Record<s.SeedPhoto, number | string>;
  for (const [key, { file, alt }] of Object.entries(s.seedPhotos) as [s.SeedPhoto, { file: string; alt: string }][]) {
    const doc = await payload.create({
      collection: "media",
      data: { alt },
      filePath: path.resolve(process.cwd(), "public/images/hassan", file),
    });
    media[key] = doc.id;
  }

  await payload.updateGlobal({ slug: "site-settings", data: s.seedSettings as never });
  await payload.updateGlobal({
    slug: "home",
    data: {
      ...s.seedHome,
      portrait: media.cutout,
      videoThumb: media.rally,
      aboutImage: media.rallyPortrait,
      _status: "published",
    } as never,
  });
  await payload.updateGlobal({
    slug: "about",
    data: {
      intro: s.seedAbout.intro,
      portrait: media.rallyPortrait,
      biography: toRichText(s.seedAbout.biography),
      values: s.seedAbout.values,
      personalStory: toRichText(s.seedAbout.personalStory),
      storyImage: media.seated,
      _status: "published",
    } as never,
  });
  await payload.updateGlobal({
    slug: "party",
    data: { intro: s.seedParty.intro, image: media.pressBriefing, role: toRichText(s.seedParty.role), agenda: s.seedParty.agenda, _status: "published" } as never,
  });

  await payload.updateGlobal({
    slug: "legal",
    data: {
      lastUpdated: new Date().toISOString(),
      privacy: toRichText(s.seedLegal.privacy),
      terms: toRichText(s.seedLegal.terms),
      cookies: toRichText(s.seedLegal.cookies),
    } as never,
  });

  for (const p of s.seedPillars) await payload.create({ collection: "pillars", data: p as never });
  for (const t of s.seedTimeline) await payload.create({ collection: "timeline", data: t as never });
  for (const p of s.seedPosts)
    await payload.create({
      collection: "posts",
      data: { ...p, coverImage: media[p.image], content: toRichText([s.TODO]), _status: "published" } as never,
    });
  for (const e of s.seedEvents)
    await payload.create({
      collection: "events",
      data: { ...e, location: { venue: e.venue, town: e.town }, description: toRichText([s.TODO]), _status: "published" } as never,
    });
  for (const p of s.seedProjects)
    await payload.create({
      collection: "projects",
      data: { ...p, coverImage: media[p.image], impact: toRichText([s.TODO]), _status: "published" } as never,
    });
  for (const g of s.seedGallery) await payload.create({ collection: "gallery", data: { ...g, type: "photo", image: media[g.image] } as never });

  return "Seed complete.";
}
