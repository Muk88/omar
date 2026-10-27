import type { Metadata } from "next";
import { CheckCircle2, Download } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getAboutContent, getSiteSettings, getTimeline } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Timeline } from "@/components/sections/Timeline";
import { BrandImage } from "@/components/media/BrandImage";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.nav.about };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale, t } = await pageContext(params);
  const [about, timeline, settings] = await Promise.all([getAboutContent(locale), getTimeline(locale), getSiteSettings(locale)]);
  const p = t.pages.about;

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title="Hassan Omar Hassan"
        intro={about.intro}
        image={about.portrait}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.about }]}
      />

      <section className="py-16 sm:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={p.bioTitle} title={p.bioHeading} />
            <RichText data={about.biography} className="mt-8" />
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-card bg-brand-deep p-6 text-white shadow-lift sm:p-8 lg:sticky lg:top-28">
              <h2 className="font-display text-xl font-bold">{p.factsTitle}</h2>
              <ul className="mt-5 space-y-3">
                {p.facts.map((f) => (
                  <li key={f} className="flex gap-3 text-sm text-white/90">
                    <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-amber" />
                    {f}
                  </li>
                ))}
              </ul>
              {settings.profilePdf ? (
                <a
                  href={settings.profilePdf.url}
                  download
                  className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-amber px-5 font-display text-sm font-bold text-ink transition hover:bg-amber-dark"
                >
                  <Download aria-hidden className="size-4" /> {p.downloadProfile}
                </a>
              ) : (
                <p className="mt-7 rounded-full border border-white/20 px-5 py-3 text-center text-xs text-white/70">{p.profileSoon}</p>
              )}
            </div>
          </aside>
        </div>
      </section>

      {timeline.length > 0 && (
        <section className="bg-tint py-16 sm:py-24">
          <div className="container-site">
            <SectionHeading eyebrow={p.journeyEyebrow} title={p.journeyTitle} />
            <Timeline items={timeline} roles={t.pages.work.roles} className="mt-12" />
          </div>
        </section>
      )}

      {about.values.length > 0 && (
        <section className="bg-brand-deep py-16 text-white sm:py-24">
          <div className="container-site">
            <SectionHeading eyebrow={p.valuesEyebrow} title={p.valuesTitle} tone="dark" />
            <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {about.values.map((v, i) => (
                <Reveal as="li" key={v.title + i} delay={i * 0.08} className="rounded-card border border-white/10 bg-white/5 p-6">
                  <span className="font-poster text-4xl text-amber">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 font-display text-xl font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm text-white/80">
                    <Txt>{v.text}</Txt>
                  </p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div aria-hidden className="absolute -top-4 -left-4 h-2/3 w-2/3 rounded-card bg-amber sm:-top-6 sm:-left-6" />
            <BrandImage image={about.storyImage} ratio="4/5" sizes="(min-width: 1024px) 40vw, 90vw" className="relative" />
          </Reveal>
          <div>
            <SectionHeading eyebrow={p.storyEyebrow} title={p.storyTitle} />
            <RichText data={about.personalStory} className="mt-6" />
          </div>
        </div>
      </section>

      <ContactStrip locale={locale} t={t} />
    </>
  );
}
