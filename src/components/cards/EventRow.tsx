import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { EventItem } from "@/lib/types";
import { Txt } from "@/components/ui/Placeholder";
import { cn, formatDate } from "@/lib/utils";

type Props = { event: EventItem; locale: string; scopeLabel: string; past?: boolean };

/** Event list row with a calendar-style date block. Safe to render on server or client. */
export function EventRow({ event, locale, scopeLabel, past }: Props) {
  return (
    <article
      className={cn(
        "group relative flex gap-4 rounded-card border border-line bg-white p-4 transition hover:border-brand hover:shadow-soft sm:gap-6 sm:p-5",
        past && "opacity-80",
      )}
    >
      <div className={cn("grid w-16 shrink-0 place-items-center self-start rounded-2xl py-2 text-center font-display leading-tight sm:w-20 sm:py-3", past ? "bg-tint text-ink" : "bg-brand text-white")}>
        <span className="block text-2xl font-extrabold sm:text-3xl">{formatDate(event.date, locale, { day: "numeric" })}</span>
        <span className={cn("block text-xs font-bold uppercase", past ? "text-brand" : "text-amber")}>{formatDate(event.date, locale, { month: "short" })}</span>
        <span className={cn("block text-[10px] font-semibold", past ? "text-muted" : "text-white/75")}>{formatDate(event.date, locale, { year: "numeric" })}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold tracking-[0.15em] text-brand uppercase">{scopeLabel}</p>
        <h3 className="mt-1 font-display text-lg font-bold text-ink group-hover:text-brand sm:text-xl">
          <Link href={`/${locale}/events/${event.slug}`} className="after:absolute after:inset-0">
            <Txt>{event.title}</Txt>
          </Link>
        </h3>
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Clock aria-hidden className="size-4 text-brand" />
            {formatDate(event.date, locale, { weekday: "short", hour: "2-digit", minute: "2-digit" })}
          </span>
          {event.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden className="size-4 text-brand" />
              <Txt>{event.location}</Txt>
            </span>
          )}
        </p>
      </div>
    </article>
  );
}
