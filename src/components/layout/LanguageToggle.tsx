"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

export function LanguageToggle({ locale, label, className }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.replace(/^\/(en|sw)(?=\/|$)/, "");

  return (
    <nav aria-label={label} className={cn("inline-flex rounded-full border border-line bg-white p-0.5 text-xs font-bold", className)}>
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          onClick={() => {
            document.cookie = `NEXT_LOCALE=${l};path=/;max-age=31536000;samesite=lax`;
          }}
          className={cn(
            "min-w-10 rounded-full px-2.5 py-1.5 text-center uppercase transition-colors",
            l === locale ? "bg-brand text-white" : "text-ink hover:text-brand",
          )}
        >
          {l}
        </Link>
      ))}
    </nav>
  );
}
