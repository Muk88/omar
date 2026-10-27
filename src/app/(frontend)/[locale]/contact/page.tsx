import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, Newspaper, Phone } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getSiteSettings } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";
import { SocialIcon, socialLabels } from "@/components/icons/SocialIcon";
import { Txt } from "@/components/ui/Placeholder";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.contact.eyebrow };
}

const real = (v: string) => Boolean(v) && !v.startsWith("[");

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale, t } = await pageContext(params);
  const settings = await getSiteSettings(locale);
  const c = t.pages.contact;
  const wa = settings.whatsapp.replace(/\D/g, "");

  const rows = [
    { Icon: MapPin, label: c.address, value: settings.address },
    { Icon: Phone, label: c.phoneLabel, value: settings.phone, href: `tel:${settings.phone.replace(/\s/g, "")}` },
    { Icon: Mail, label: c.emailLabel, value: settings.email, href: `mailto:${settings.email}` },
  ].filter((r) => r.value);

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} intro={c.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.contact }]} />

      <section className="py-14 sm:py-20">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="rounded-card border border-line bg-white p-6 shadow-soft sm:p-10 lg:col-span-7">
            <h2 className="font-display text-2xl font-extrabold text-ink sm:text-3xl">{c.formTitle}</h2>
            <div className="mt-6">
              <ContactForm locale={locale} t={c} turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY} />
            </div>
          </div>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-card bg-brand-deep p-6 text-white shadow-lift sm:p-8">
              <h2 className="font-display text-xl font-bold">{c.infoTitle}</h2>
              <dl className="mt-5 space-y-4">
                {rows.map(({ Icon, label, value, href }) => (
                  <div key={label} className="flex gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-amber">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <div>
                      <dt className="text-xs font-bold tracking-[0.15em] text-amber uppercase">{label}</dt>
                      <dd className="mt-0.5 font-semibold">
                        {href && real(value) ? (
                          <a href={href} className="hover:text-amber">
                            {value}
                          </a>
                        ) : (
                          <Txt>{value}</Txt>
                        )}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
              {wa && (
                <a
                  href={`https://wa.me/${wa}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 font-display text-sm font-bold text-ink"
                >
                  <SocialIcon platform="whatsapp" className="size-5" /> {c.whatsapp}
                </a>
              )}
              <div className="mt-6 border-t border-white/15 pt-5">
                <p className="text-xs font-bold tracking-[0.15em] text-amber uppercase">{c.follow}</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {settings.socials.map((s) => (
                    <li key={s.platform}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={socialLabels[s.platform]}
                        className="grid size-11 place-items-center rounded-full bg-white/10 transition hover:bg-amber hover:text-ink"
                      >
                        <SocialIcon platform={s.platform} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-card border border-line bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-amber text-ink">
                  <Newspaper aria-hidden className="size-5" />
                </span>
                <h2 className="font-display text-xl font-bold text-ink">{c.mediaTitle}</h2>
              </div>
              <p className="mt-3 text-sm text-muted">{c.mediaText}</p>
              {real(settings.mediaEmail) && (
                <a href={`mailto:${settings.mediaEmail}`} className="mt-3 block font-semibold text-brand underline">
                  {settings.mediaEmail}
                </a>
              )}
              <Link href={`/${locale}/media`} className="mt-4 inline-block text-sm font-bold text-brand hover:underline">
                {c.mediaCentre} →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section aria-labelledby="map-title" className="pb-16 sm:pb-24">
        <div className="container-site">
          <h2 id="map-title" className="sr-only">
            {c.mapTitle}
          </h2>
          {settings.mapEmbedUrl.startsWith("https://") ? (
            <iframe
              title={c.mapTitle}
              src={settings.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="h-80 w-full rounded-card border border-line sm:h-96"
            />
          ) : (
            <div className="grid h-64 place-items-center rounded-card border border-dashed border-line bg-tint p-6 text-center text-muted">
              <p className="flex items-center gap-2">
                <MapPin aria-hidden className="size-5 text-brand" /> {c.mapPending}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
