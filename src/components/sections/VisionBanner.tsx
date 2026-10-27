import type { Dictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";

export function VisionBanner({ locale, t }: { locale: string; t: Dictionary }) {
  return (
    <section className="container-site pb-16 sm:pb-24">
      <Reveal className="relative isolate overflow-hidden rounded-[2rem] bg-brand px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
        <div aria-hidden className="absolute -top-16 -right-16 -z-10 size-64 rotate-12 rounded-[2.5rem] bg-amber sm:size-80" />
        <div aria-hidden className="absolute -top-8 -right-8 -z-10 size-64 rotate-12 rounded-[2.5rem] bg-brand-dark/60 sm:size-80" />
        <div aria-hidden className="absolute -bottom-24 -left-10 -z-10 size-72 rounded-full bg-brand-deep/60" />
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold sm:text-4xl lg:text-5xl">{t.home.bannerTitle}</h2>
          <p className="mt-4 text-base text-white/90 sm:text-lg">{t.home.bannerText}</p>
          <ButtonLink href={`/${locale}/vision`} size="lg" className="mt-8">
            {t.cta.learnMore}
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
