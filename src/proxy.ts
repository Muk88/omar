import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, hasLocale } from "@/i18n/config";

/** Redirects un-prefixed URLs (e.g. "/about") to the visitor's language ("/en/about"). */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (hasLocale(first)) return;

  const saved = request.cookies.get("NEXT_LOCALE")?.value ?? "";
  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const locale = hasLocale(saved) ? saved : accept.startsWith("sw") ? "sw" : defaultLocale;

  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip the CMS admin, APIs, Next internals and any file with an extension.
  matcher: ["/((?!admin|api|_next|.*\\..*).*)"],
};
