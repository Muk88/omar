import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getTimeline } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterGrid } from "@/components/ui/FilterGrid";
import { BrandImage } from "@/components/media/BrandImage";
import { Txt } from "@/components/ui/Placeholder";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/work">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.work.title };
}

export default async function WorkPage({ params }: PageProps<"/[locale]/work">) {
  const { locale, t } = await pageContext(params);
  const timeline = await getTimeline(locale);
  const p = t.pages.work;

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={p.title}
        intro={p.intro}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.work }]}
      />
      <section className="py-14 sm:py-20">
        <div className="container-site">
          <FilterGrid
            label={p.eyebrow}
            allLabel={p.all}
            filters={Object.entries(p.roles).map(([value, label]) => ({ value, label }))}
            as="ol"
            className="grid gap-6 md:grid-cols-2"
            items={timeline.map((item) => ({
              key: item.id,
              tags: [item.role],
              node: (
                <article className="flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition hover:border-brand hover:shadow-lift">
                  {item.image && <BrandImage image={item.image} ratio="16/9" sizes="(min-width: 768px) 45vw, 92vw" duotone className="rounded-none shadow-none" />}
                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">
                        <Txt>{item.period}</Txt>
                      </span>
                      <span className="text-xs font-bold tracking-[0.15em] text-brand uppercase">{p.roles[item.role as keyof typeof p.roles] ?? item.role}</span>
                    </div>
                    <h2 className="mt-4 font-display text-2xl font-bold text-ink">{item.title}</h2>
                    {item.description && (
                      <p className="mt-3 text-muted">
                        <Txt>{item.description}</Txt>
                      </p>
                    )}
                    {item.highlights.length > 0 && (
                      <div className="mt-6 border-t border-line pt-5">
                        <h3 className="text-sm font-bold text-ink">{p.highlights}</h3>
                        <ul className="mt-3 space-y-2">
                          {item.highlights.map((h) => (
                            <li key={h} className="flex gap-2 text-sm text-muted">
                              <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand" />
                              <Txt>{h}</Txt>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              ),
            }))}
          />
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
