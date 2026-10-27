import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getPost, getPosts, getSlugs } from "@/lib/content";
import { locales } from "@/i18n/config";
import { BrandImage } from "@/components/media/BrandImage";
import { RichText } from "@/components/ui/RichText";
import { ShareLinks } from "@/components/ui/ShareLinks";
import { NewsCard } from "@/components/cards/NewsCard";
import { Txt } from "@/components/ui/Placeholder";
import { ContactStrip } from "@/components/sections/ContactStrip";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const slugs = await getSlugs("posts");
  return locales.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/news/[slug]">): Promise<Metadata> {
  const { locale } = await pageContext(params);
  const post = await getPost(locale, (await params).slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

export default async function ArticlePage({ params }: PageProps<"/[locale]/news/[slug]">) {
  const { locale, t } = await pageContext(params);
  const post = await getPost(locale, (await params).slug);
  if (!post) notFound();
  const related = (await getPosts(locale, { limit: 4 })).filter((p) => p.slug !== post.slug).slice(0, 3);
  const cat = (c: string) => t.categories[c as keyof typeof t.categories] ?? c;
  const url = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/${locale}/news/${post.slug}`;

  return (
    <>
      <article>
        <header className="border-b border-line bg-[#f4f8f3]">
          <div className="container-site max-w-4xl py-10 sm:py-14">
            <Link href={`/${locale}/news`} className="inline-flex items-center gap-2 text-sm font-bold text-brand hover:underline">
              <ArrowLeft aria-hidden className="size-4" /> {t.pages.news.back}
            </Link>
            <p className="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">{cat(post.category)}</span>
              <time dateTime={post.date} className="font-semibold text-muted">
                {formatDate(post.date, locale)}
              </time>
            </p>
            <h1 className="mt-4 text-3xl leading-tight font-extrabold text-ink sm:text-5xl">
              <Txt>{post.title}</Txt>
            </h1>
            {post.excerpt && (
              <p className="mt-5 text-lg text-muted">
                <Txt>{post.excerpt}</Txt>
              </p>
            )}
          </div>
        </header>
        <div className="container-site max-w-4xl py-10 sm:py-14">
          {post.image && <BrandImage image={post.image} ratio="16/9" sizes="(min-width: 1024px) 56rem, 100vw" priority />}
          <RichText data={post.content} className="mt-10" />
          {post.tags.length > 0 && (
            <ul className="mt-10 flex flex-wrap gap-2" aria-label={t.pages.news.tags}>
              {post.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-tint px-3 py-1 text-xs font-semibold text-brand">
                  #{tag}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 border-t border-line pt-6">
            <ShareLinks url={url} title={post.title} label={t.pages.news.share} />
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-tint py-14 sm:py-20">
          <div className="container-site">
            <h2 className="font-display text-3xl font-extrabold text-ink">{t.home.newsTitle}</h2>
            <ul className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <NewsCard post={r} locale={locale} categoryLabel={cat(r.category)} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
