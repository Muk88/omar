import Link from "next/link";
import { CalendarDays, MapPin, Play } from "lucide-react";
import type { EventItem, HomeContent } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { LiteYouTube } from "@/components/media/LiteYouTube";
import { Txt } from "@/components/ui/Placeholder";

type Props = { events: EventItem[]; video: HomeContent["featuredVideo"]; locale: string; t: Dictionary };

export function EventsAndVideo({ events, video, locale, t }: Props) {
  return (
    <section className="bg-ink py-16 text-white sm:py-24">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow={t.home.eventsEyebrow} title={t.home.eventsTitle} tone="dark" />
          <ul className="mt-10 space-y-4">
            {events.map((e, i) => {
              const d = e.date ? new Date(e.date) : null;
              return (
                <Reveal as="li" key={e.slug} delay={i * 0.08}>
                  <Link
                    href={`/${locale}/events/${e.slug}`}
                    className="group flex gap-4 rounded-card border border-white/10 bg-white/5 p-4 transition hover:border-amber hover:bg-white/10 sm:gap-5 sm:p-5"
                  >
                    <span className="grid w-16 shrink-0 place-items-center rounded-xl bg-brand py-2 text-center font-display leading-tight">
                      {d ? (
                        <>
                          <span className="block text-2xl font-extrabold">{d.getDate()}</span>
                          <span className="block text-xs font-bold text-amber uppercase">
                            {d.toLocaleDateString(locale === "sw" ? "sw-KE" : "en-KE", { month: "short" })}
                          </span>
                        </>
                      ) : (
                        <CalendarDays aria-label={t.common.dateTbc} className="size-6 text-amber" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-display text-lg font-bold group-hover:text-amber">
                        <Txt>{e.title}</Txt>
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-sm text-white/70">
                        <MapPin aria-hidden className="size-4 text-amber" />
                        <Txt>{e.location}</Txt>
                      </span>
                      {!d && <span className="mt-1 block text-xs text-white/60">{t.common.dateTbc}</span>}
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
          <Link href={`/${locale}/events`} className="mt-6 inline-block text-sm font-bold text-amber hover:underline">
            {t.home.allEvents} →
          </Link>
        </div>

        <div id="featured-video" className="scroll-mt-24 lg:col-span-7">
          <SectionHeading eyebrow={t.home.videoEyebrow} title={t.home.videoTitle} tone="dark" />
          <Reveal className="relative mt-10 aspect-video overflow-hidden rounded-card bg-brand-deep shadow-lift">
            {video.youtubeId ? (
              <LiteYouTube id={video.youtubeId} title={video.title} playLabel={t.home.playVideo} />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,var(--brand-deep),var(--ink))] p-6 text-center">
                <div>
                  <span className="mx-auto grid size-20 place-items-center rounded-full bg-amber text-ink">
                    <Play aria-hidden className="ml-1 size-8 fill-current" />
                  </span>
                  <p className="mt-4 text-sm text-white/70">{t.home.noVideo}</p>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
