import Image from "next/image";
import type { ImageRef } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  image?: ImageRef;
  /** Shown (visually hidden) when no image is set. */
  fallbackLabel?: string;
  /** CSS aspect-ratio, e.g. "4/5". Keeps mixed photos consistent. */
  ratio?: string;
  sizes: string;
  priority?: boolean; // maps to next/image `preload` (Next 16)
  duotone?: boolean;
  crop?: "rounded" | "diagonal" | "diagonal-left";
  className?: string;
};

/** The standard image treatment: fixed ratio, crop, soft shadow, optional green duotone, blur-up. */
export function BrandImage({ image, fallbackLabel, ratio = "4/3", sizes, priority, duotone, crop = "rounded", className }: Props) {
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-brand-deep shadow-soft",
        crop === "rounded" && "rounded-card",
        crop === "diagonal" && "clip-diagonal rounded-t-card",
        crop === "diagonal-left" && "clip-diagonal-left rounded-r-card",
        duotone && "duotone",
        className,
      )}
      style={{ aspectRatio: ratio }}
    >
      {image ? (
      <Image
        src={image.src}
        alt={image.alt}
        fill
        sizes={sizes}
        preload={priority}
        placeholder={image.blurDataURL ? "blur" : "empty"}
        blurDataURL={image.blurDataURL}
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      ) : (
        <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,var(--brand-green),var(--brand-deep))]">
          <span aria-hidden className="font-display text-5xl font-extrabold text-white/25">
            H<span className="text-amber/60">O</span>
          </span>
          {fallbackLabel && <span className="sr-only">{fallbackLabel}</span>}
        </div>
      )}
    </div>
  );
}
