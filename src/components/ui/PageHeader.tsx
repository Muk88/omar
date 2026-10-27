import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ImageRef } from "@/lib/types";
import { BrandImage } from "@/components/media/BrandImage";
import { Reveal } from "@/components/motion/Reveal";
import { Txt } from "./Placeholder";
import { cn } from "@/lib/utils";

type Crumb = { label: string; href?: string };
type Props = {
  eyebrow: string;
  title: string;
  intro?: string;
  image?: ImageRef;
  crumbs: Crumb[];
  crumbLabel: string;
  children?: React.ReactNode;
};

/** Shared header for inner pages: same light grid background and type scale as the home hero. */
export function PageHeader({ eyebrow, title, intro, image, crumbs, crumbLabel, children }: Props) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-[#f4f8f3]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 [background-image:linear-gradient(rgb(0_128_0/0.07)_1px,transparent_1px),linear-gradient(90deg,rgb(0_128_0/0.07)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_at_30%_30%,#000_10%,transparent_70%)]"
      />
      <div className={cn("container-site grid items-center gap-10 py-10 sm:py-14 lg:py-16", image && "lg:grid-cols-12")}>
        <div className={cn(image && "lg:col-span-7")}>
          <nav aria-label={crumbLabel}>
            <ol className="flex flex-wrap items-center gap-1 text-xs font-semibold text-muted">
              {crumbs.map((c, i) => (
                <li key={i} className="flex items-center gap-1">
                  {i > 0 && <ChevronRight aria-hidden className="size-3.5" />}
                  {c.href ? (
                    <Link href={c.href} className="hover:text-brand">
                      {c.label}
                    </Link>
                  ) : (
                    <span aria-current="page" className="text-ink">
                      {c.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber px-3.5 py-1.5 text-[11px] font-bold tracking-[0.18em] text-ink uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-ink" />
            {eyebrow}
          </p>
          <h1 className="mt-5 font-poster text-5xl leading-[0.95] text-ink uppercase sm:text-6xl lg:text-7xl">
            <Txt>{title}</Txt>
          </h1>
          {intro && (
            <p className="mt-5 max-w-2xl border-l-4 border-brand pl-4 text-base leading-relaxed text-muted sm:text-lg">
              <Txt>{intro}</Txt>
            </p>
          )}
          {children && <div className="mt-7">{children}</div>}
        </div>
        {image && (
          <Reveal className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none">
            <div aria-hidden className="absolute -right-3 -bottom-3 h-2/3 w-2/3 rounded-card bg-amber sm:-right-5 sm:-bottom-5" />
            <BrandImage image={image} ratio="4/3" sizes="(min-width: 1024px) 38vw, 90vw" priority className="relative" />
          </Reveal>
        )}
      </div>
    </section>
  );
}
