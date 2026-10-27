import type { Metadata } from "next";
import { Briefcase, Download } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getPillars, getSiteSettings } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";
import { pillarIcons } from "@/components/sections/VisionPillars";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/vision">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.vision.title };
}

export default async function VisionPage({ params }: PageProps<"/[locale]/vision">) {
  const { locale, t } = await pageContext(params);
  const [pillars, settings] = await Promise.all([getPillars(locale), getSiteSettings(locale)]);
  const p = t.pages.vision;

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.vision }]}>
        {settings.manifestoPdf ? (
          <a
            href={settings.manifestoPdf.url}
            download
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-amber px-6 font-display font-bold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-amber-dark"
          >
            <Download aria-hidden className="size-4" /> {p.manifesto}
          </a>
        ) : (
          <p className="inline-flex rounded-full border border-dashed border-amber-dark px-5 py-2.5 text-sm font-semibold text-ink">{p.manifestoSoon}</p>
        )}
      </PageHeader>

      <section className="py-14 sm:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <nav aria-label={p.pillarsNav} className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <h2 className="text-xs font-bold tracking-[0.2em] text-brand uppercase">{p.pillarsNav}</h2>
              <ol className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-2 lg:flex-col lg:gap-1 lg:overflow-visible">
                {pillars.map((pillar, i) => (
                  <li key={pillar.slug} className="shrink-0">
                    <a
                      href={`#${pillar.slug}`}
                      className="flex items-center gap-3 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold whitespace-nowrap text-ink transition hover:border-brand hover:text-brand lg:rounded-xl lg:border-transparent lg:bg-transparent lg:px-3"
                    >
                      <span className="font-poster text-brand">{String(i + 1).padStart(2, "0")}</span>
                      {pillar.title}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="space-y-8 lg:col-span-9">
            {pillars.map((pillar, i) => {
              const Icon = pillarIcons[pillar.icon] ?? Briefcase;
              return (
                <Reveal key={pillar.slug}>
                  <article id={pillar.slug} className="scroll-mt-28 overflow-hidden rounded-card border border-line bg-white">
                    <header className="relative flex items-center gap-5 bg-brand-deep p-6 text-white sm:p-8">
                      <span aria-hidden className="absolute -top-6 right-4 font-poster text-[7rem] leading-none text-white/5 sm:text-[9rem]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-amber text-ink">
                        <Icon aria-hidden className="size-7" />
                      </span>
                      <h2 className="relative font-display text-2xl font-extrabold sm:text-3xl">{pillar.title}</h2>
                    </header>
                    <div className="p-6 sm:p-8">
                      <p className="text-lg text-ink">
                        <Txt>{pillar.summary}</Txt>
                      </p>
                      {pillar.body?.root?.children?.length ? (
                        <RichText data={pillar.body} className="mt-6" />
                      ) : (
                        <p className="mt-6 rounded-xl bg-tint p-4 text-sm text-muted">{p.planPending}</p>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
