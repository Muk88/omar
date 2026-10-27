import Link from "next/link";
import { cn } from "@/lib/utils";

/** Switches between News and the Media centre, which share the "News & Media" menu item. */
export function MediaTabs({ locale, active, labels }: { locale: string; active: "news" | "media"; labels: { news: string; media: string } }) {
  return (
    <nav aria-label={labels.news} className="inline-flex rounded-full border border-line bg-white p-1">
      {(["news", "media"] as const).map((k) => (
        <Link
          key={k}
          href={`/${locale}/${k}`}
          aria-current={active === k ? "page" : undefined}
          className={cn("inline-flex min-h-10 items-center rounded-full px-5 text-sm font-semibold", active === k ? "bg-brand text-white" : "text-ink hover:text-brand")}
        >
          {labels[k]}
        </Link>
      ))}
    </nav>
  );
}
