import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ locale, tone = "dark" }: { locale: string; tone?: "dark" | "light" }) {
  return (
    <Link href={`/${locale}`} className="group inline-flex items-center gap-3" aria-label="Hassan Omar, home">
      <span className="inline-flex size-10 items-center justify-center rounded-xl bg-brand font-display text-lg font-extrabold text-white shadow-soft transition-transform group-hover:rotate-[-4deg]">
        H<span className="text-amber">O</span>
      </span>
      <span className="leading-tight">
        <span className={cn("block font-display text-base font-extrabold", tone === "dark" ? "text-ink" : "text-white")}>Hassan Omar</span>
        <span className={cn("block text-[11px] font-semibold tracking-[0.15em] uppercase", tone === "dark" ? "text-brand" : "text-amber")}>
          Mombasa 2027
        </span>
      </span>
    </Link>
  );
}
