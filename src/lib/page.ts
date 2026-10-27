import "server-only";
import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

/** Resolves and validates the locale route param, and loads the dictionary. */
export async function pageContext(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  return { locale: locale as Locale, t: await getDictionary(locale) };
}
