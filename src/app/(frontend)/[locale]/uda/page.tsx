import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getEvents, getPartyContent, getPosts, getSiteSettings } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";
import { NewsCard } from "@/components/cards/NewsCard";
import { EventRow } from "@/components/cards/EventRow";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/uda">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.uda.eyebrow };
}

// "Upcoming" depends on today's date, so refresh at least hourly (content edits refresh instantly).
export const revalidate = 3600;

export default async function PartyPage({ params }: PageProps<"/[locale]/uda">) {
  const { locale, t } = await pageContext(params);
  const [party, settings, posts, events] = await Promise.all([
    getPartyContent(locale),
    getSiteSettings(locale),
    getPosts(locale, { category: "party", limit: 3 }),
    getEvents(locale, "upcoming"),
  ]);
  const national = events.filter((e) => e.scope === "national").slice(0, 4);
  const p = t.pages.uda;

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        intro={party.intro}
        image={party.image}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.uda }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-site max-w-4xl">
          <SectionHeading eyebrow={p.roleEyebrow} title={p.roleTitle} />
          <RichText data={party.role} className="mt-8" />
        </div>
      </section>

      {party.agenda.length > 0 && (
        <section className="bg-brand-deep py-16 text-white sm:py-24">
          <div className="container-site">
            <SectionHeading eyebrow={p.agendaEyebrow} title={p.agendaTitle} tone="dark" />
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {party.agenda.map((a, i) => (
                <Reveal as="li" key={i} delay={i * 0.08} className="rounded-card border border-white/10 bg-white/5 p-6 sm:p-8">
                  <span className="font-poster text-5xl text-amber">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 font-display text-xl font-bold">
                    <Txt>{a.title}</Txt>
                  </h3>
                  <p className="mt-2 text-sm text-white/80">
                    <Txt>{a.text}</Txt>
                  </p>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="py-16 sm:py-24">
          <div className="container-site">
            <SectionHeading eyebrow={p.eyebrow} title={p.newsTitle} />
            <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post) => (
                <li key={post.slug}>
                  <NewsCard post={post} locale={locale} categoryLabel={t.categories[post.category as keyof typeof t.categories] ?? post.category} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-tint py-16 sm:py-24">
        <div className="container-site">
          <SectionHeading eyebrow={t.pages.events.eyebrow} title={p.eventsTitle} />
          {national.length ? (
            <ul className="mt-10 grid gap-4 lg:grid-cols-2">
              {national.map((e) => (
                <li key={e.slug}>
                  <EventRow event={e} locale={locale} scopeLabel={t.pages.events.scopes.national} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-muted">{p.noEvents}</p>
          )}
        </div>
      </section>

      <section className="container-site py-16 sm:py-24">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-white sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -top-20 -right-20 -z-10 size-72 rotate-12 rounded-[3rem] bg-brand" />
          <div aria-hidden className="absolute -top-10 -right-10 -z-10 size-72 rotate-12 rounded-[3rem] border-4 border-amber/60" />
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold sm:text-4xl">{p.bannerTitle}</h2>
            <p className="mt-4 text-white/80">{p.bannerText}</p>
            {settings.partyUrl && (
              <a
                href={settings.partyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-amber px-7 font-display font-semibold text-ink transition hover:-translate-y-0.5 hover:bg-amber-dark"
              >
                {t.cta.learnMore} <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
