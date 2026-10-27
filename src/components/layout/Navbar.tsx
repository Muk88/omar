"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { LanguageToggle } from "./LanguageToggle";

type Props = {
  locale: Locale;
  items: { path: string; label: string }[];
  labels: { home: string; contact: string; menu: string; close: string; language: string };
};

export function Navbar({ locale, items, labels }: Props) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (path: string) =>
    pathname.startsWith(`/${locale}${path}`) || (path === "/news" && pathname.startsWith(`/${locale}/media`));

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,box-shadow,border-color] duration-300",
        scrolled || open ? "border-line bg-white/95 shadow-[0_6px_24px_-16px_rgb(0_0_0/0.35)] backdrop-blur" : "border-transparent bg-white",
      )}
    >
      <div className="container-site flex h-16 items-center justify-between gap-4 lg:h-20">
        <Logo locale={locale} />

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {items.map((item) => (
              <li key={item.path}>
                <Link
                  href={`/${locale}${item.path}`}
                  aria-current={isActive(item.path) ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-sm font-semibold transition-colors hover:text-brand",
                    "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded after:bg-amber after:transition-transform hover:after:scale-x-100",
                    isActive(item.path) ? "text-brand after:scale-x-100" : "text-ink",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageToggle locale={locale} label={labels.language} className="hidden sm:inline-flex" />
          <Link
            href={`/${locale}/contact`}
            className="hidden min-h-11 items-center rounded-full bg-amber px-5 font-display text-sm font-bold text-ink shadow-[0_8px_24px_-10px_rgb(245_166_35/0.7)] transition hover:-translate-y-0.5 hover:bg-amber-dark sm:inline-flex"
          >
            {labels.contact}
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="grid size-11 place-items-center rounded-full text-ink hover:bg-tint xl:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? labels.close : labels.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

    </header>
      {/* Mobile / tablet menu */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-white lg:top-20 xl:hidden"
      >
        <nav
          aria-label="Mobile"
          className="container-site flex flex-col py-6"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
        >
          <Link href={`/${locale}`} className="border-b border-line py-4 font-display text-xl font-bold text-ink">
            {labels.home}
          </Link>
          {items.map((item) => (
            <Link
              key={item.path}
              href={`/${locale}${item.path}`}
              aria-current={isActive(item.path) ? "page" : undefined}
              className={cn(
                "border-b border-line py-4 font-display text-xl font-bold",
                isActive(item.path) ? "text-brand" : "text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-8 flex flex-col gap-4">
            <Link
              href={`/${locale}/contact`}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-amber font-display text-base font-bold text-ink"
            >
              {labels.contact}
            </Link>
            <LanguageToggle locale={locale} label={labels.language} className="self-center" />
          </div>
        </nav>
      </div>
    </>
  );
}
