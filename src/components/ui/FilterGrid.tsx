"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Item = { key: string; tags: string[]; node: ReactNode };
type Props = {
  filters: { value: string; label: string }[];
  allLabel: string;
  items: Item[];
  label: string;
  className?: string;
  emptyText?: string;
  as?: "ul" | "ol";
};

/** Filter chips over a list of server-rendered items. */
export function FilterGrid({ filters, allLabel, items, label, className, emptyText, as: List = "ul" }: Props) {
  const [active, setActive] = useState<string>("all");
  const visible = active === "all" ? items : items.filter((i) => i.tags.includes(active));
  const used = filters.filter((f) => items.some((i) => i.tags.includes(f.value)));

  return (
    <div>
      {used.length > 1 && (
        <div role="group" aria-label={label} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 sm:flex-wrap">
          {[{ value: "all", label: allLabel }, ...used].map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={active === f.value}
              onClick={() => setActive(f.value)}
              className={cn(
                "min-h-10 shrink-0 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                active === f.value ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand hover:text-brand",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {visible.length}
      </p>
      {visible.length ? (
        <List className={cn("mt-6", className)}>
          {visible.map((i) => (
            <li key={i.key} className="animate-[fadeIn_.35s_ease]">
              {i.node}
            </li>
          ))}
        </List>
      ) : (
        <p className="mt-8 text-muted">{emptyText}</p>
      )}
    </div>
  );
}
