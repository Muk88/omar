import { Anchor, Briefcase, Droplets, GraduationCap, HeartPulse, Users, Building2, Shield, Palmtree, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { VisionPillar } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";

export const pillarIcons: Record<string, LucideIcon> = {
  briefcase: Briefcase,
  anchor: Anchor,
  "heart-pulse": HeartPulse,
  "graduation-cap": GraduationCap,
  droplets: Droplets,
  users: Users,
  building: Building2,
  shield: Shield,
  palmtree: Palmtree,
};

export function VisionPillars({ items, locale, t }: { items: VisionPillar[]; locale: string; t: Dictionary }) {
  return (
    <section className="bg-tint py-16 sm:py-24">
      <div className="container-site">
        <SectionHeading eyebrow={t.home.visionEyebrow} title={t.home.visionTitle} intro={t.home.visionIntro} />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => {
            const Icon = pillarIcons[p.icon] ?? Briefcase;
            return (
              <Reveal as="li" key={p.slug} delay={(i % 3) * 0.08}>
                <Link
                  href={`/${locale}/vision#${p.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-lift sm:p-8"
                >
                  <span aria-hidden className="absolute top-0 right-0 h-1.5 w-0 bg-amber transition-all duration-500 group-hover:w-full" />
                  <span className="grid size-14 place-items-center rounded-2xl bg-brand text-white transition-transform duration-300 group-hover:rotate-[-6deg]">
                    <Icon aria-hidden className="size-7" />
                  </span>
                  <span className="mt-6 font-display text-xl font-bold text-ink">{p.title}</span>
                  <span className="mt-2 text-sm text-muted">
                    <Txt>{p.summary}</Txt>
                  </span>
                  <span className="mt-6 text-sm font-bold text-brand">{t.cta.learnMore} →</span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
