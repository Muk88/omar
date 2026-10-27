import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

/** Builds a locale-prefixed internal href, e.g. href("sw", "/about") -> "/sw/about". */
export const href = (locale: string, path = "/") => `/${locale}${path === "/" ? "" : path}`;
