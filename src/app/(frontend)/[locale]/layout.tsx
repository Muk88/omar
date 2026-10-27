import type { Metadata, Viewport } from "next";
import { Anton, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSiteSettings } from "@/lib/content";
import { navItems } from "@/lib/nav";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { PreviewBanner } from "@/components/layout/PreviewBanner";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Hassan Omar | UDA Secretary General", template: "%s | Hassan Omar" },
  description:
    "Official website of Hassan Omar Hassan, Secretary General of the United Democratic Alliance (UDA) and aspirant for Governor of Mombasa County, 2027.",
};

export const viewport: Viewport = { themeColor: "#008000", width: "device-width", initialScale: 1 };

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const [t, settings] = await Promise.all([getDictionary(locale), getSiteSettings(locale)]);

  return (
    <html lang={locale} className={`${inter.variable} ${jakarta.variable} ${anton.variable} antialiased`}>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main"
          className="sr-only z-[100] rounded-full bg-amber px-4 py-2 font-bold text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.nav.skip}
        </a>
        <PreviewBanner path={`/${locale}`} />
        <Navbar
          locale={locale}
          items={navItems(t.nav)}
          labels={{ home: t.nav.home, contact: t.nav.contact, menu: t.nav.menu, close: t.nav.close, language: t.nav.language }}
        />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer locale={locale} t={t} settings={settings} />
        <WhatsAppButton number={settings.whatsapp} label={t.common.whatsapp} />
      </body>
    </html>
  );
}
