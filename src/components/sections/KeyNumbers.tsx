import type { KeyNumber } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { Counter } from "@/components/motion/Counter";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Txt } from "@/components/ui/Placeholder";

export function KeyNumbers({ items, t }: { items: KeyNumber[]; t: Dictionary }) {
  return (
    <section className="relative overflow-hidden bg-brand-deep py-16 text-white sm:py-24">
      <div aria-hidden className="absolute -right-24 -bottom-24 size-80 rotate-12 rounded-[3rem] border-[10px] border-amber/20" />
      <div className="container-site relative">
        <SectionHeading eyebrow={t.home.numbersEyebrow} title={t.home.numbersTitle} tone="dark" />
        <ul className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-card bg-white/10 lg:grid-cols-4">
          {items.map((n, i) => (
            <Reveal as="li" key={n.label} delay={i * 0.08} className="bg-brand-deep p-6 sm:p-8">
              <p className="font-display text-4xl font-extrabold text-amber sm:text-5xl">
                {n.placeholder ? <span className="text-white/50">—</span> : <Counter value={n.value} prefix={n.prefix} suffix={n.suffix} />}
              </p>
              <p className="mt-3 text-sm text-white/85 sm:text-base">
                <Txt>{n.label}</Txt>
              </p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
