import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarPlus, Clock, ExternalLink, MapPin } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getEvent, getSlugs } from "@/lib/content";
import { locales } from "@/i18n/config";
import type { EventItem } from "@/lib/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { ShareLinks } from "@/components/ui/ShareLinks";
import { Txt } from "@/components/ui/Placeholder";
import { ContactStrip } from "@/components/sections/ContactStrip";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const slugs = await getSlugs("events");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/events/[slug]">): Promise<Metadata> {
  const { locale } = await pageContext(params);
  const event = await getEvent(locale, (await params).slug);
  return event ? { title: event.title, description: event.summary } : {};
}

/** A downloadable .ics file so visitors can save the event to their phone calendar. */
const icsHref = (e: EventItem, url: string) => {
  const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const start = e.date!;
  const end = e.endDate ?? new Date(new Date(start).getTime() + 2 * 3600_000).toISOString();
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Hassan Omar//Events//EN",
    "BEGIN:VEVENT",
    `UID:${e.slug}@hassanomar`,
    `DTSTAMP:${stamp(start)}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${e.title}`,
    `LOCATION:${e.location}`,
    `URL:${url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
};

export default async function EventPage({ params }: PageProps<"/[locale]/events/[slug]">) {
  const { locale, t } = await pageContext(params);
  const event = await getEvent(locale, (await params).slug);
  if (!event) notFound();
  const p = t.pages.events;
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/${locale}/events/${event.slug}`;
  const when = formatDate(event.date, locale, { dateStyle: "full", timeStyle: "short" });

  return (
    <>
      <PageHeader
        eyebrow={p.scopes[event.scope]}
        title={event.title}
        intro={event.summary}
        image={event.image}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.events, href: `/${locale}/events` }, { label: event.title }]}
      />
      <section className="py-14 sm:py-20">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4">
            <div className="rounded-card bg-ink p-6 text-white shadow-lift">
              <dl className="space-y-5">
                <div className="flex gap-3">
                  <Clock aria-hidden className="mt-0.5 size-5 shrink-0 text-amber" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.15em] text-amber uppercase">{p.when}</dt>
                    <dd className="mt-1 font-semibold">
                      <time dateTime={event.date}>{when}</time>
                    </dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-amber" />
                  <div>
                    <dt className="text-xs font-bold tracking-[0.15em] text-amber uppercase">{p.where}</dt>
                    <dd className="mt-1 font-semibold">
                      <Txt>{event.location}</Txt>
                    </dd>
                  </div>
                </div>
              </dl>
              <div className="mt-6 flex flex-col gap-3">
                {event.date && (
                  <a
                    href={icsHref(event, url)}
                    download={`${event.slug}.ics`}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-amber px-5 font-display text-sm font-bold text-ink hover:bg-amber-dark"
                  >
                    <CalendarPlus aria-hidden className="size-4" /> {p.addToCalendar}
                  </a>
                )}
                {event.mapUrl && (
                  <a
                    href={event.mapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-2 border-white/70 px-5 font-display text-sm font-bold hover:bg-white hover:text-ink"
                  >
                    <ExternalLink aria-hidden className="size-4" /> {p.map}
                  </a>
                )}
              </div>
            </div>
          </aside>
          <div className="lg:col-span-8">
            <RichText data={event.description} />
            <div className="mt-10 border-t border-line pt-6">
              <ShareLinks url={url} title={event.title} label={t.pages.news.share} />
            </div>
            <Link href={`/${locale}/events`} className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
              <ArrowLeft aria-hidden className="size-4" /> {p.back}
            </Link>
          </div>
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
