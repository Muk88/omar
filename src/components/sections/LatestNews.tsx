import Link from "next/link";
import type { NewsItem } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { BrandImage } from "@/components/media/BrandImage";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { Txt } from "@/components/ui/Placeholder";

export function LatestNews({ items, locale, t }: { items: NewsItem[]; locale: string; t: Dictionary }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-site">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow={t.home.newsEyebrow} title={t.home.newsTitle} />
          <ButtonLink href={`/${locale}/news`} variant="outline-dark" className="self-start sm:self-auto">
            {t.home.allNews}
          </ButtonLink>
        </div>
        <ul className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {items.map((n, i) => (
            <Reveal as="li" key={n.slug} delay={i * 0.08} className={i === 0 ? "md:col-span-2 lg:col-span-1" : undefined}>
              <article className="group relative flex h-full flex-col">
                <BrandImage image={n.image} ratio="3/2" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" duotone />
                <span className="absolute top-4 left-4 rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">{n.category}</span>
                <p className="mt-5 text-xs font-semibold tracking-wider text-muted uppercase">
                  {n.date ? new Date(n.date).toLocaleDateString(locale === "sw" ? "sw-KE" : "en-KE", { dateStyle: "long" }) : t.common.dateTbc}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold text-ink transition-colors group-hover:text-brand">
                  <Link href={`/${locale}/news/${n.slug}`} className="after:absolute after:inset-0">
                    {n.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">
                  <Txt>{n.excerpt}</Txt>
                </p>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
