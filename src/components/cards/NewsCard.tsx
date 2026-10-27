import Link from "next/link";
import type { Post } from "@/lib/types";
import { BrandImage } from "@/components/media/BrandImage";
import { Txt } from "@/components/ui/Placeholder";
import { formatDate } from "@/lib/utils";

export function NewsCard({ post, locale, categoryLabel }: { post: Post; locale: string; categoryLabel: string }) {
  return (
    <article className="group relative flex h-full flex-col">
      <BrandImage image={post.image} fallbackLabel={post.title} ratio="3/2" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" duotone />
      <span className="absolute top-4 left-4 rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">{categoryLabel}</span>
      <p className="mt-5 text-xs font-semibold tracking-wider text-muted uppercase">
        <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
      </p>
      <h3 className="mt-2 font-display text-xl font-bold text-ink transition-colors group-hover:text-brand">
        <Link href={`/${locale}/news/${post.slug}`} className="after:absolute after:inset-0">
          <Txt>{post.title}</Txt>
        </Link>
      </h3>
      {post.excerpt && (
        <p className="mt-2 line-clamp-3 text-sm text-muted">
          <Txt>{post.excerpt}</Txt>
        </p>
      )}
    </article>
  );
}
