import "server-only";
import type { Locale } from "@/i18n/config";
import type { HomeContent, SiteSettings } from "./types";
import { homeContent, siteSettings } from "@/content/seed";

/**
 * Content access layer. Pages only talk to these functions, so the source
 * (seed data now, Payload CMS next) can change without touching any page.
 */
export async function getSiteSettings(_locale: Locale): Promise<SiteSettings> {
  return siteSettings;
}

export async function getHomeContent(_locale: Locale): Promise<HomeContent> {
  return homeContent;
}
