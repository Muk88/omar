import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Builds a locale-prefixed internal href, e.g. href("sw", "/about") -> "/sw/about". */
export const href = (locale: string, path = "/") => `/${locale}${path === "/" ? "" : path}`;

const intlLocale = (locale: string) => (locale === "sw" ? "sw-KE" : "en-KE");

export const formatDate = (iso: string | undefined, locale: string, opts: Intl.DateTimeFormatOptions = { dateStyle: "long" }) =>
  iso ? new Intl.DateTimeFormat(intlLocale(locale), { timeZone: "Africa/Nairobi", ...opts }).format(new Date(iso)) : "";
