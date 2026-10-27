import { notFound } from "next/navigation";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getEvents, getHomeContent, getPillars, getPosts, getSiteSettings } from "@/lib/content";
import { Hero } from "@/components/sections/Hero";
import { AboutStrip } from "@/components/sections/AboutStrip";
import { KeyNumbers } from "@/components/sections/KeyNumbers";
import { VisionPillars } from "@/components/sections/VisionPillars";
import { LatestNews } from "@/components/sections/LatestNews";
import { EventsAndVideo } from "@/components/sections/EventsAndVideo";
import { SocialSection } from "@/components/sections/SocialSection";
import { VisionBanner } from "@/components/sections/VisionBanner";
import { ContactStrip } from "@/components/sections/ContactStrip";

// "Upcoming" depends on today's date, so refresh at least hourly (content edits refresh instantly).
export const revalidate = 3600;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const [t, home, settings, posts, events, pillars] = await Promise.all([
    getDictionary(locale),
    getHomeContent(locale),
    getSiteSettings(locale),
    getPosts(locale, { featured: true, limit: 3 }),
    getEvents(locale, "upcoming", 3),
    getPillars(locale, true),
  ]);

  return (
    <>
      <Hero data={home.hero} nextEvent={events[0]} videoThumb={home.videoThumb} locale={locale} t={t} />
      <AboutStrip data={home.about} locale={locale} t={t} />
      <KeyNumbers items={home.keyNumbers} t={t} />
      <VisionPillars items={pillars} locale={locale} t={t} />
      <LatestNews items={posts} locale={locale} t={t} />
      <EventsAndVideo events={events} video={home.featuredVideo} locale={locale} t={t} />
      <SocialSection items={settings.socials} t={t} />
      <VisionBanner locale={locale} t={t} />
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
