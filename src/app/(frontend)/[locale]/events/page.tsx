import type { Metadata } from "next";
import { pageContext } from "@/lib/page";
import { getEvents } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { EventsView } from "@/components/events/EventsView";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/events">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.events.title };
}

// "Upcoming" depends on today's date, so refresh at least hourly (content edits refresh instantly).
export const revalidate = 3600;

export default async function EventsPage({ params }: PageProps<"/[locale]/events">) {
  const { locale, t } = await pageContext(params);
  const [upcoming, past] = await Promise.all([getEvents(locale, "upcoming"), getEvents(locale, "past")]);
  const p = t.pages.events;
  const start = upcoming[0]?.date ?? new Date().toISOString();

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.events }]} />
      <section className="py-14 sm:py-20">
        <div className="container-site max-w-5xl">
          <EventsView upcoming={upcoming} past={past} locale={locale} labels={p} initialMonth={start.slice(0, 7)} />
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
