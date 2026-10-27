import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "outline-dark" | "green";

const variants: Record<Variant, string> = {
  // Black text on amber: 9.8:1 contrast.
  primary: "bg-amber text-ink hover:bg-amber-dark shadow-[0_8px_24px_-8px_rgb(245_166_35/0.6)]",
  outline: "border-2 border-white/80 text-white hover:bg-white hover:text-ink",
  "outline-dark": "border-2 border-brand text-brand hover:bg-brand hover:text-white",
  green: "bg-brand text-white hover:bg-brand-dark",
};

type Props = ComponentProps<typeof Link> & { variant?: Variant; size?: "md" | "lg" };

export function ButtonLink({ variant = "primary", size = "md", className, children, ...props }: Props) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-display font-semibold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0",
        size === "lg" ? "min-h-12 px-7 text-base" : "min-h-11 px-5 text-sm",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
