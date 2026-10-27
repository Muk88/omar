import { cn } from "@/lib/utils";

type Props = {
  eyebrow: string;
  title: string;
  intro?: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({ eyebrow, title, intro, tone = "light", align = "left", className }: Props) {
  const dark = tone === "dark";
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("mb-3 inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase", dark ? "text-amber" : "text-brand")}>
        <span aria-hidden className="h-0.5 w-8 rounded bg-amber" />
        {eyebrow}
      </p>
      <h2 className={cn("text-3xl font-extrabold sm:text-4xl lg:text-5xl", dark ? "text-white" : "text-ink")}>{title}</h2>
      {intro && <p className={cn("mt-4 text-base sm:text-lg", dark ? "text-white/80" : "text-muted")}>{intro}</p>}
    </div>
  );
}
