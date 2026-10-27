import type { SocialLink } from "@/lib/types";
import type { Dictionary } from "@/i18n/dictionaries";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialIcon, socialLabels } from "@/components/icons/SocialIcon";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";

export function SocialSection({ items, t }: { items: SocialLink[]; t: Dictionary }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="container-site">
        <SectionHeading eyebrow={t.home.socialEyebrow} title={t.home.socialTitle} intro={t.home.socialIntro} align="center" />
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((s, i) => (
            <Reveal as="li" key={s.platform} delay={i * 0.06} className={i === items.length - 1 && items.length % 2 ? "col-span-2 sm:col-span-1" : undefined}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full flex-col items-center gap-3 rounded-card border border-line bg-white p-6 text-center transition hover:-translate-y-1 hover:border-brand hover:bg-brand hover:text-white hover:shadow-lift"
              >
                <span className="grid size-14 place-items-center rounded-full bg-tint text-brand transition group-hover:bg-amber group-hover:text-ink">
                  <SocialIcon platform={s.platform} className="size-6" />
                </span>
                <span className="font-display font-bold">{socialLabels[s.platform]}</span>
                {s.handle && (
                  <span className="text-xs text-muted group-hover:text-white/80">
                    <Txt>{s.handle}</Txt>
                  </span>
                )}
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
