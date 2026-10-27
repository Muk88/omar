"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, List } from "lucide-react";
import type { EventItem } from "@/lib/types";
import { EventRow } from "@/components/cards/EventRow";
import { cn } from "@/lib/utils";

type Labels = {
  upcoming: string;
  past: string;
  list: string;
  calendar: string;
  noUpcoming: string;
  noPast: string;
  prevMonth: string;
  nextMonth: string;
  scopes: Record<string, string>;
};

type Props = { upcoming: EventItem[]; past: EventItem[]; locale: string; labels: Labels; initialMonth: string };

const TZ = "Africa/Nairobi";
/** "YYYY-MM-DD" in Kenya time, so events land on the right calendar day. */
const ymd = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

export function EventsView({ upcoming, past, locale, labels, initialMonth }: Props) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [view, setView] = useState<"list" | "calendar">("list");
  const [month, setMonth] = useState(initialMonth); // "YYYY-MM"
  const events = tab === "upcoming" ? upcoming : past;
  const intl = locale === "sw" ? "sw-KE" : "en-KE";

  const all = useMemo(() => [...upcoming, ...past], [upcoming, past]);
  const byDay = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const e of all) if (e.date) map.set(ymd(e.date), [...(map.get(ymd(e.date)) ?? []), e]);
    return map;
  }, [all]);

  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (first.getUTCDay() + 6) % 7; // Monday-first
  const shift = (d: number) => {
    const n = new Date(Date.UTC(y, m - 1 + d, 1));
    setMonth(`${n.getUTCFullYear()}-${String(n.getUTCMonth() + 1).padStart(2, "0")}`);
  };
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(intl, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + i))));
  const monthEvents = all.filter((e) => e.date && ymd(e.date).startsWith(month)).sort((a, b) => (a.date! < b.date! ? -1 : 1));

  const toggle = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {view === "list" ? (
          <div role="tablist" className="inline-flex rounded-full border border-line bg-white p-1">
            {(["upcoming", "past"] as const).map((k) => (
              <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)} className={cn(toggle, tab === k ? "bg-brand text-white" : "text-ink hover:text-brand")}>
                {labels[k]} <span className="text-xs opacity-75">({(k === "upcoming" ? upcoming : past).length})</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => shift(-1)} aria-label={labels.prevMonth} className="grid size-10 place-items-center rounded-full border border-line bg-white hover:border-brand hover:text-brand">
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <h2 className="min-w-44 text-center font-display text-xl font-bold text-ink" aria-live="polite">
              {new Intl.DateTimeFormat(intl, { month: "long", year: "numeric", timeZone: "UTC" }).format(first)}
            </h2>
            <button type="button" onClick={() => shift(1)} aria-label={labels.nextMonth} className="grid size-10 place-items-center rounded-full border border-line bg-white hover:border-brand hover:text-brand">
              <ChevronRight aria-hidden className="size-5" />
            </button>
          </div>
        )}
        <div className="inline-flex rounded-full border border-line bg-white p-1">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")} className={cn(toggle, view === "list" ? "bg-ink text-white" : "text-ink")}>
            <List aria-hidden className="size-4" /> {labels.list}
          </button>
          <button type="button" aria-pressed={view === "calendar"} onClick={() => setView("calendar")} className={cn(toggle, view === "calendar" ? "bg-ink text-white" : "text-ink")}>
            <CalendarDays aria-hidden className="size-4" /> {labels.calendar}
          </button>
        </div>
      </div>

      {view === "list" ? (
        events.length ? (
          <ul className="mt-8 space-y-4">
            {events.map((e) => (
              <li key={e.slug}>
                <EventRow event={e} locale={locale} scopeLabel={labels.scopes[e.scope] ?? e.scope} past={tab === "past"} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-card border border-dashed border-line p-10 text-center text-muted">{tab === "upcoming" ? labels.noUpcoming : labels.noPast}</p>
        )
      ) : (
        <div className="mt-8">
          <div className="grid grid-cols-7 overflow-hidden rounded-card border border-line bg-line text-sm" style={{ gap: 1 }}>
            {weekdays.map((d) => (
              <div key={d} className="bg-tint py-2 text-center text-xs font-bold tracking-wider text-brand uppercase">
                {d}
              </div>
            ))}
            {Array.from({ length: offset }).map((_, i) => (
              <div key={`pad${i}`} className="min-h-14 bg-white/60 sm:min-h-24" />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const key = `${month}-${String(i + 1).padStart(2, "0")}`;
              const dayEvents = byDay.get(key) ?? [];
              return (
                <div key={key} className={cn("min-h-14 bg-white p-1.5 sm:min-h-24 sm:p-2", dayEvents.length && "bg-tint/60")}>
                  <span className={cn("grid size-7 place-items-center rounded-full text-xs font-bold", dayEvents.length ? "bg-brand text-white" : "text-muted")}>{i + 1}</span>
                  <ul className="mt-1 hidden space-y-1 sm:block">
                    {dayEvents.map((e) => (
                      <li key={e.slug}>
                        <Link href={`/${locale}/events/${e.slug}`} className="line-clamp-2 rounded-md bg-amber/90 px-1.5 py-0.5 text-[11px] leading-tight font-semibold text-ink hover:bg-amber">
                          {e.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          {/* Small screens: list the month's events under the grid */}
          <ul className="mt-6 space-y-3 sm:hidden">
            {monthEvents.map((e) => (
              <li key={e.slug}>
                <EventRow event={e} locale={locale} scopeLabel={labels.scopes[e.scope] ?? e.scope} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
