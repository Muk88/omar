import Link from "next/link";
import { MapPin } from "lucide-react";
import type { Project } from "@/lib/types";
import { BrandImage } from "@/components/media/BrandImage";
import { Txt } from "@/components/ui/Placeholder";
import { cn } from "@/lib/utils";

export const statusStyles: Record<Project["status"], string> = {
  planned: "bg-white text-ink ring-1 ring-line",
  ongoing: "bg-amber text-ink",
  completed: "bg-brand text-white",
};

type Props = { project: Project; locale: string; categoryLabel: string; statusLabel: string };

export function ProjectCard({ project, locale, categoryLabel, statusLabel }: Props) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative">
        <BrandImage image={project.image} fallbackLabel={project.title} ratio="16/10" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw" duotone className="rounded-none shadow-none" />
        <span className={cn("absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold", statusStyles[project.status])}>{statusLabel}</span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold tracking-[0.15em] text-brand uppercase">{categoryLabel}</p>
        <h3 className="mt-2 font-display text-xl font-bold text-ink group-hover:text-brand">
          <Link href={`/${locale}/projects/${project.slug}`} className="after:absolute after:inset-0">
            <Txt>{project.title}</Txt>
          </Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">
          <Txt>{project.summary}</Txt>
        </p>
        {project.location && (
          <p className="mt-auto flex items-center gap-1.5 pt-5 text-sm font-semibold text-ink">
            <MapPin aria-hidden className="size-4 text-brand" />
            {project.location}
          </p>
        )}
      </div>
    </article>
  );
}
