import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Flag, MapPin, Tag, Target } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getProject, getSlugs } from "@/lib/content";
import { locales } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { MasonryGallery } from "@/components/media/MasonryGallery";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Txt } from "@/components/ui/Placeholder";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateStaticParams() {
  const slugs = await getSlugs("projects");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale } = await pageContext(params);
  const project = await getProject(locale, (await params).slug);
  return project ? { title: project.title, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, t } = await pageContext(params);
  const project = await getProject(locale, (await params).slug);
  if (!project) notFound();
  const p = t.pages.projects;

  const facts = [
    { Icon: Target, label: p.goal, value: project.goal },
    { Icon: MapPin, label: p.location, value: project.location },
    { Icon: Flag, label: p.status, value: p.statuses[project.status] },
    { Icon: Tag, label: p.category, value: p.categories[project.category as keyof typeof p.categories] ?? project.category },
  ].filter((f) => f.value);

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={project.title}
        intro={project.summary}
        image={project.image}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.projects, href: `/${locale}/projects` }, { label: project.title }]}
      />
      <section className="py-14 sm:py-20">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <dl className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {facts.map(({ Icon, label, value }) => (
              <div key={label} className="flex gap-4 rounded-card border border-line bg-white p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-tint text-brand">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <dt className="text-xs font-bold tracking-[0.15em] text-brand uppercase">{label}</dt>
                  <dd className="mt-1 font-semibold text-ink">
                    <Txt>{value}</Txt>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
          <div className="lg:col-span-8">
            <h2 className="font-display text-3xl font-extrabold text-ink">{p.impact}</h2>
            <RichText data={project.impact} className="mt-6" />
            <Link href={`/${locale}/projects`} className="mt-10 inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
              <ArrowLeft aria-hidden className="size-4" /> {p.back}
            </Link>
          </div>
        </div>
      </section>
      {project.gallery.length > 0 && (
        <section className="bg-tint py-14 sm:py-20">
          <div className="container-site">
            <SectionHeading eyebrow={p.eyebrow} title={p.gallery} />
            <div className="mt-10">
              <MasonryGallery items={project.gallery.map((image) => ({ image, caption: image.alt }))} labels={t.pages.media} />
            </div>
          </div>
        </section>
      )}
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
