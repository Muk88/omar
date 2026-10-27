import type { HomeContent } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { BrandImage } from "@/components/media/BrandImage";
import { ButtonLink } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";

export function AboutStrip({ data, locale, t }: { data: HomeContent["about"]; locale: string; t: Dictionary }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div aria-hidden className="absolute -bottom-4 -left-4 h-2/3 w-2/3 rounded-card bg-amber sm:-bottom-6 sm:-left-6" />
          <div aria-hidden className="absolute -top-4 -right-4 size-28 rounded-card border-4 border-brand sm:-top-6 sm:-right-6" />
          <BrandImage image={data.image} ratio="4/5" sizes="(min-width: 1024px) 40vw, 90vw" duotone className="relative" />
        </Reveal>
        <Reveal delay={0.1}>
          <SectionHeading eyebrow={t.home.aboutEyebrow} title={data.heading} />
          <p className="mt-6 text-base leading-relaxed text-muted sm:text-lg">
            <Txt>{data.body}</Txt>
          </p>
          <div className="mt-8">
            <ButtonLink href={`/${locale}/about`} variant="green" size="lg">
              {t.cta.learnMore}
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
