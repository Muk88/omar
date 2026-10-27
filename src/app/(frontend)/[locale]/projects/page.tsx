import type { Metadata } from "next";
import { pageContext } from "@/lib/page";
import { getProjects } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterGrid } from "@/components/ui/FilterGrid";
import { ProjectCard } from "@/components/cards/ProjectCard";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/projects">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.projects.title };
}

export default async function ProjectsPage({ params }: PageProps<"/[locale]/projects">) {
  const { locale, t } = await pageContext(params);
  const projects = await getProjects(locale);
  const p = t.pages.projects;
  const cat = (c: string) => p.categories[c as keyof typeof p.categories] ?? c;

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.projects }]} />
      <section className="py-14 sm:py-20">
        <div className="container-site">
          <FilterGrid
            label={p.category}
            allLabel={p.all}
            emptyText={p.empty}
            filters={Object.entries(p.categories).map(([value, label]) => ({ value, label }))}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            items={projects.map((project) => ({
              key: project.slug,
              tags: [project.category],
              node: <ProjectCard project={project} locale={locale} categoryLabel={cat(project.category)} statusLabel={p.statuses[project.status]} />,
            }))}
          />
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
