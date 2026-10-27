import type { Metadata } from "next";
import { pageContext } from "@/lib/page";
import { getPosts } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { FilterGrid } from "@/components/ui/FilterGrid";
import { NewsCard } from "@/components/cards/NewsCard";
import { MediaTabs } from "@/components/ui/MediaTabs";
import { ContactStrip } from "@/components/sections/ContactStrip";

export async function generateMetadata({ params }: PageProps<"/[locale]/news">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.news.title };
}

export default async function NewsPage({ params }: PageProps<"/[locale]/news">) {
  const { locale, t } = await pageContext(params);
  const posts = await getPosts(locale);
  const p = t.pages.news;
  const cat = (c: string) => t.categories[c as keyof typeof t.categories] ?? c;

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.news }]}>
        <MediaTabs locale={locale} active="news" labels={{ news: t.categories.news, media: p.mediaCentre }} />
      </PageHeader>
      <section className="py-14 sm:py-20">
        <div className="container-site">
          <FilterGrid
            label={p.eyebrow}
            allLabel={p.all}
            emptyText={p.empty}
            filters={Object.entries(t.categories).map(([value, label]) => ({ value, label }))}
            className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3"
            items={posts.map((post) => ({ key: post.slug, tags: [post.category], node: <NewsCard post={post} locale={locale} categoryLabel={cat(post.category)} /> }))}
          />
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
