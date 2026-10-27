import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin, Play } from "lucide-react";
import type { EventItem, Hero as HeroData, ImageRef } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";
import { cn } from "@/lib/utils";

type Props = {
  data: HeroData;
  nextEvent?: EventItem;
  videoThumb?: ImageRef;
  locale: string;
  t: Dictionary;
};

/** Striped "2027" mark, top right. */
function YearMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 250 118" className={className} aria-hidden>
      <defs>
        <pattern id="hero-stripes" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2.6" height="7" fill="var(--brand-green)" />
        </pattern>
      </defs>
      <text
        x="250"
        y="112"
        textAnchor="end"
        fontSize="138"
        fill="url(#hero-stripes)"
        stroke="var(--brand-green)"
        strokeWidth="1.4"
        style={{ fontFamily: "var(--font-anton)" }}
      >
        2027
      </text>
    </svg>
  );
}

function VideoCard({ image, t, className }: { image?: ImageRef; t: Dictionary; className?: string }) {
  return (
    <Link
      href="#featured-video"
      className={cn("group flex items-center gap-4 rounded-2xl bg-white p-2.5 pr-5 shadow-soft ring-1 ring-line transition hover:-translate-y-1 hover:shadow-lift", className)}
    >
      <span className="relative block aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-xl">
        {image ? (
          <Image src={image.src} alt="" fill sizes="112px" className="object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 bg-[linear-gradient(135deg,var(--brand-green),var(--brand-deep))]" />
        )}
        <span className="absolute inset-0 grid place-items-center bg-ink/25">
          <span className="grid size-10 place-items-center rounded-full bg-amber text-ink shadow-lift transition group-hover:scale-110">
            <Play aria-hidden className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
      </span>
      <span>
        <span className="block text-[11px] font-bold tracking-[0.18em] text-brand uppercase">{t.home.videoEyebrow}</span>
        <span className="mt-1 block font-display text-base leading-snug font-bold text-ink">{t.home.videoTitle}</span>
      </span>
    </Link>
  );
}

function EventCard({ event, locale, t, className }: { event?: EventItem; locale: string; t: Dictionary; className?: string }) {
  const date = event?.date
    ? new Date(event.date).toLocaleDateString(locale === "sw" ? "sw-KE" : "en-KE", { weekday: "short", day: "numeric", month: "short" })
    : t.common.dateTbc;
  return (
    <Link
      href={`/${locale}/events${event ? `/${event.slug}` : ""}`}
      className={cn("block rounded-2xl bg-ink p-5 text-white shadow-lift transition hover:-translate-y-1", className)}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-amber px-3 py-1 text-[11px] font-bold tracking-wider text-ink uppercase">{t.home.nextEvent}</span>
        <span className="flex items-center gap-1.5 text-xs text-white/75">
          <CalendarDays aria-hidden className="size-3.5" />
          {date}
        </span>
      </span>
      <span className="mt-4 line-clamp-1 block font-display text-lg leading-snug font-bold">
        <Txt>{event?.title ?? t.home.eventsTitle}</Txt>
      </span>
      {event && (
        <span className="mt-2 flex items-center gap-1.5 text-sm text-white/75">
          <MapPin aria-hidden className="size-4 text-amber" />
          <Txt>{event.location}</Txt>
        </span>
      )}
    </Link>
  );
}

export function Hero({ data, nextEvent, videoThumb, locale, t }: Props) {
  const words = data.name.toUpperCase().split(" ");
  // Giant name: "HASSAN OMAR" (the last name is dropped visually to keep the mark bold; full name stays in the H1 for SEO).
  const display = words.length > 2 ? words.slice(0, 2) : words;

  return (
    <section className="relative isolate overflow-hidden bg-[#f4f8f3] lg:h-[calc(100svh-5rem)] lg:min-h-[680px] lg:max-h-[940px]">
      {/* Background: faint grid that fades out, plus a soft light pool behind the portrait */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [background-image:linear-gradient(rgb(0_128_0/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(0_128_0/0.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_50%_40%,#000_10%,transparent_75%)]"
      />
      <div aria-hidden className="absolute bottom-0 left-1/2 -z-10 h-[70%] w-[min(900px,95vw)] -translate-x-1/2 rounded-t-full bg-white/80 blur-2xl" />

      {/* Text layer */}
      <div className="relative z-30 container-site flex flex-col pt-10 sm:pt-14 lg:h-full lg:justify-between lg:pt-12 lg:pb-10">
        <div className="flex items-start justify-between gap-6">
          <div className="max-w-md lg:max-w-sm xl:max-w-md">
            <Reveal y={10}>
              <p className="inline-flex items-center gap-2 rounded-full bg-amber px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-ink uppercase">
                <span aria-hidden className="size-1.5 rounded-full bg-ink" />
                {data.eyebrow}
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <p className="mt-6 border-l-4 border-brand pl-4 font-display text-2xl leading-tight font-extrabold text-ink uppercase sm:text-[1.7rem]">
                {data.tagline.split("|").map((part, i) => (
                  <span key={i} className={cn("block", i > 0 && "text-brand")}>
                    {part.trim()}
                  </span>
                ))}
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-[15px] leading-relaxed text-muted">{data.intro}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-7 flex flex-wrap gap-3">
                <ButtonLink href={`/${locale}/about`} size="lg">
                  {t.cta.learnMore} <ArrowRight aria-hidden className="size-4" />
                </ButtonLink>
                <ButtonLink href={`/${locale}/contact`} variant="outline-dark" size="lg">
                  {t.cta.contact}
                </ButtonLink>
              </div>
            </Reveal>
          </div>

          <div className="hidden text-right lg:block">
            <YearMark className="ml-auto w-56 xl:w-64" />
            <p className="mt-2 text-xs font-bold tracking-[0.18em] text-ink uppercase">{t.home.electionCaption}</p>
          </div>
        </div>

        <div className="pointer-events-none hidden items-end justify-between gap-6 lg:flex [&>*]:pointer-events-auto">
          <VideoCard image={videoThumb} t={t} className="w-80" />
          <EventCard event={nextEvent} locale={locale} t={t} className="w-80" />
        </div>
      </div>

      {/* Visual layer: giant name behind, portrait, outlined name in front */}
      <div className="relative mt-4 h-[360px] min-[480px]:h-[440px] sm:h-[560px] lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
        <h1 className="absolute inset-x-0 bottom-[20%] z-0 text-center leading-[0.82] whitespace-nowrap text-brand lg:bottom-[22%]" style={{ fontFamily: "var(--font-anton)" }}>
          <span className="sr-only">{data.name}</span>
          <span aria-hidden className="text-[17.5vw] sm:text-[16vw] lg:text-[min(14vw,13.5rem)]">
            {display[0]}
          </span>{" "}
          <span aria-hidden className="text-[17.5vw] sm:text-[16vw] lg:text-[min(14vw,13.5rem)]">
            {display.slice(1).join(" ")}
          </span>
        </h1>

        {data.portrait && (
        <Image
          src={data.portrait.src}
          alt={data.portrait.alt}
          width={data.portrait.width}
          height={data.portrait.height}
          preload
          sizes="(min-width: 1024px) 720px, 95vw"
          className="absolute bottom-0 left-1/2 z-10 h-[80%] w-auto sm:h-[80%] max-w-none -translate-x-[46%] object-contain object-bottom drop-shadow-[0_30px_40px_rgb(2_61_16/0.25)] lg:h-[92%]"
        />
        )}

        {/* Outlined copy of the name over the portrait keeps it readable across his chest */}
        <p
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-[20%] z-20 text-center leading-[0.82] whitespace-nowrap text-transparent [-webkit-text-stroke:1px_rgb(0_128_0/0.55)] lg:bottom-[22%] lg:[-webkit-text-stroke-width:1.5px]"
          style={{ fontFamily: "var(--font-anton)" }}
        >
          <span className="text-[17.5vw] sm:text-[16vw] lg:text-[min(14vw,13.5rem)]">{display[0]}</span>{" "}
          <span className="text-[17.5vw] sm:text-[16vw] lg:text-[min(14vw,13.5rem)]">{display.slice(1).join(" ")}</span>
        </p>

        <div className="absolute top-0 right-4 z-0 text-right sm:right-6 lg:hidden">
          <YearMark className="ml-auto w-24 sm:w-36" />
          <p className="mt-1 text-[10px] font-bold tracking-[0.16em] text-ink uppercase sm:text-xs">{t.home.electionCaption}</p>
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#f4f8f3] to-transparent lg:h-24" />
      </div>

      {/* Mobile / tablet cards */}
      <div className="relative z-30 container-site grid gap-3 pt-2 pb-10 sm:grid-cols-2 lg:hidden">
        <VideoCard image={videoThumb} t={t} />
        <EventCard event={nextEvent} locale={locale} t={t} />
      </div>
    </section>
  );
}
