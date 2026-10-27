import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SiteSettings } from "@/lib/types";
import { navItems } from "@/lib/nav";
import { SocialIcon, socialLabels } from "@/components/icons/SocialIcon";
import { Txt } from "@/components/ui/Placeholder";
import { Logo } from "./Logo";

type Props = { locale: string; t: Dictionary; settings: SiteSettings };

export function Footer({ locale, t, settings }: Props) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink text-white">
      <div aria-hidden className="absolute -top-40 -right-40 size-96 rounded-full bg-brand/30 blur-3xl" />
      <div className="container-site relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div className="space-y-4 sm:col-span-2 lg:col-span-1">
          <Logo locale={locale} tone="light" />
          <p className="max-w-xs text-sm text-white/70">UDA Secretary General. Aspirant, Governor of Mombasa County, 2027.</p>
          <ul className="flex flex-wrap gap-2" aria-label={t.footer.follow}>
            {settings.socials.map((s) => (
              <li key={s.platform}>
                <a
                  href={s.url}
                  aria-label={socialLabels[s.platform]}
                  className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-amber hover:text-ink"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <SocialIcon platform={s.platform} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={t.footer.explore}>
          <h2 className="mb-4 text-sm font-bold tracking-widest text-amber uppercase">{t.footer.explore}</h2>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-1">
            {[{ path: "", label: t.nav.home }, ...navItems(t.nav), { path: "/contact", label: t.nav.contact }].map((i) => (
              <li key={i.path}>
                <Link href={`/${locale}${i.path}`} className="text-white/80 hover:text-amber">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-4 text-sm font-bold tracking-widest text-amber uppercase">{t.footer.contact}</h2>
          <ul className="space-y-3 text-sm text-white/80">
            {[
              { Icon: MapPin, value: settings.address },
              { Icon: Phone, value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
              { Icon: Mail, value: settings.email, href: `mailto:${settings.email}` },
            ]
              .filter((c) => c.value)
              .map(({ Icon, value, href }) => (
                <li key={value} className="flex gap-3">
                  <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-amber" />
                  {href && !value.startsWith("[") ? (
                    <a href={href} className="hover:text-amber">
                      {value}
                    </a>
                  ) : (
                    <span>
                      <Txt>{value}</Txt>
                    </span>
                  )}
                </li>
              ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-sm font-bold tracking-widest text-amber uppercase">{t.footer.legal}</h2>
          <ul className="space-y-2 text-sm">
            {(["privacy", "terms", "cookies"] as const).map((k) => (
              <li key={k}>
                <Link href={`/${locale}/legal/${k}`} className="text-white/80 hover:text-amber">
                  {t.footer[k]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-site flex flex-col gap-2 py-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Hassan Omar. {t.footer.rights}
          </p>
          <p>
            <Txt>{settings.publishedBy}</Txt>
          </p>
        </div>
      </div>
    </footer>
  );
}
