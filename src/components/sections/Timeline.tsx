import type { TimelineItem } from "@/lib/types";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "@/components/ui/Placeholder";
import { cn } from "@/lib/utils";

/** Vertical timeline: a single line on mobile, alternating sides on desktop. */
export function Timeline({ items, roles, className }: { items: TimelineItem[]; roles: Record<string, string>; className?: string }) {
  return (
    <ol className={cn("relative space-y-8 before:absolute before:top-2 before:bottom-2 before:left-[11px] before:w-0.5 before:bg-brand/25 lg:before:left-1/2", className)}>
      {items.map((item, i) => (
        <Reveal as="li" key={item.id} className={cn("relative pl-10 lg:w-1/2 lg:pl-0", i % 2 ? "lg:ml-auto lg:pl-12" : "lg:pr-12 lg:text-right")}>
          <span
            aria-hidden
            className={cn("absolute top-1.5 left-0 size-6 rounded-full border-4 border-tint bg-brand ring-2 ring-brand", i % 2 ? "lg:-left-3" : "lg:right-[-12px] lg:left-auto")}
          />
          <div className="rounded-card border border-line bg-white p-6 shadow-soft">
            <p className={cn("flex flex-wrap items-center gap-2", !(i % 2) && "lg:justify-end")}>
              <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-ink">
                <Txt>{item.period}</Txt>
              </span>
              <span className="text-xs font-bold tracking-[0.15em] text-brand uppercase">{roles[item.role] ?? item.role}</span>
            </p>
            <h3 className="mt-3 font-display text-xl font-bold text-ink">{item.title}</h3>
            {item.description && (
              <p className="mt-2 text-sm text-muted">
                <Txt>{item.description}</Txt>
              </p>
            )}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
