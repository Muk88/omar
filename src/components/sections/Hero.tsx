import type { Hero as HeroData } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/motion/Reveal";
import { BrandImage } from "@/components/media/BrandImage";
import { ArrowRight } from "lucide-react";

export function Hero({ data, locale, t }: { data: HeroData; locale: string; t: Dictionary }) {
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,var(--brand-deep)_0%,#05280c_55%,var(--ink)_100%)] text-white">
      {/* Background texture: diagonal lines and a soft green glow */}
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.07] [background-image:repeating-linear-gradient(115deg,#fff_0_1px,transparent_1px_28px)]" />
      <div aria-hidden className="absolute top-1/3 -left-32 -z-10 size-[28rem] rounded-full bg-brand/40 blur-3xl" />

      <div className="container-site grid items-center gap-10 pt-12 pb-0 sm:pt-16 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-12 lg:gap-8 lg:pt-10">
        <div className="lg:col-span-7 lg:pb-16">
          <Reveal y={12}>
            <p className="inline-flex items-center gap-2 rounded-full bg-amber px-4 py-1.5 text-xs font-bold tracking-[0.18em] text-ink uppercase">
              <span className="size-1.5 rounded-full bg-ink" aria-hidden />
              {data.eyebrow}
            </p>
          </Reveal>
          {/* The H1 is not animated so it paints immediately (good LCP). */}
          <h1 className="mt-6 text-[2.6rem] leading-[1.02] font-extrabold sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
            {data.name.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="relative inline-block text-amber">
              {data.name.split(" ").slice(-1)}
              <svg aria-hidden viewBox="0 0 300 20" className="absolute -bottom-2 left-0 h-3 w-full text-amber/70" preserveAspectRatio="none">
                <path d="M2 15 Q 150 -5 298 12" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <Reveal delay={0.1}>
            <p className="mt-6 font-display text-lg font-semibold text-white sm:text-2xl">{data.tagline}</p>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-4 max-w-xl text-base text-white/80 sm:text-lg">{data.intro}</p>
          </Reveal>
          <Reveal delay={0.3}>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:gap-4">
              <ButtonLink href={`/${locale}/about`} size="lg">
                {t.cta.learnMore} <ArrowRight aria-hidden className="size-4" />
              </ButtonLink>
              <ButtonLink href={`/${locale}/contact`} variant="outline" size="lg">
                {t.cta.contact}
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <div className="relative mx-auto w-full max-w-sm self-end sm:max-w-md lg:col-span-5 lg:max-w-none">
          {/* Amber geometric accents behind the portrait */}
          <div aria-hidden className="absolute top-[14%] left-0 aspect-square w-[78%] -rotate-6 rounded-[2.5rem] bg-amber shadow-lift" />
          <div aria-hidden className="absolute top-[6%] left-[2%] w-[78%] aspect-square -rotate-6 rounded-[2.5rem] border-2 border-amber/50" />
          <div aria-hidden className="absolute top-[4%] right-0 size-20 rounded-full border-[6px] border-amber/70 sm:size-28" />
          <div aria-hidden className="absolute bottom-[22%] left-[2%] z-20 grid grid-cols-5 gap-2 opacity-70">
            {Array.from({ length: 15 }).map((_, i) => (
              <span key={i} className="size-1.5 rounded-full bg-white" />
            ))}
          </div>
          <div className="relative z-10 ml-auto w-[86%]">
            <BrandImage
              image={data.portrait}
              ratio="9/11"
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 28rem, 90vw"
              priority
              crop="diagonal"
              className="shadow-lift"
            />
            {/* Green-to-black gradient overlay melting the portrait into the section */}
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(10_10_10/0.85)_0%,rgb(2_61_16/0.25)_35%,transparent_60%)] clip-diagonal" />
          </div>
        </div>
      </div>
    </section>
  );
}
