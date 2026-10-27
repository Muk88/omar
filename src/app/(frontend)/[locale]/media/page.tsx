import type { Metadata } from "next";
import { Download, ExternalLink, Mail, Newspaper } from "lucide-react";
import { pageContext } from "@/lib/page";
import { getGallery, getPressLinks, getSiteSettings } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MasonryGallery } from "@/components/media/MasonryGallery";
import { LiteYouTube } from "@/components/media/LiteYouTube";
import { MediaTabs } from "@/components/ui/MediaTabs";
import { ContactStrip } from "@/components/sections/ContactStrip";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/media">): Promise<Metadata> {
  const { t } = await pageContext(params);
  return { title: t.pages.media.eyebrow };
}

export default async function MediaPage({ params }: PageProps<"/[locale]/media">) {
  const { locale, t } = await pageContext(params);
  const [gallery, press, settings] = await Promise.all([getGallery(locale), getPressLinks(), getSiteSettings(locale)]);
  const p = t.pages.media;
  const photos = gallery.filter((g) => g.type === "photo" && g.image);
  const videos = gallery.filter((g) => g.type === "video" && g.youtubeId);

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} intro={p.intro} crumbLabel={t.pages.breadcrumb} crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.nav.news, href: `/${locale}/news` }, { label: p.eyebrow }]}>
        <MediaTabs locale={locale} active="media" labels={{ news: t.categories.news, media: t.pages.news.mediaCentre }} />
      </PageHeader>

      <section className="py-14 sm:py-20" aria-labelledby="photos">
        <div className="container-site">
          <SectionHeading eyebrow={p.eyebrow} title={p.photos} />
          <div id="photos" className="mt-10">
            {photos.length ? (
              <MasonryGallery items={photos.map((g) => ({ image: g.image!, caption: g.caption }))} labels={p} />
            ) : (
              <p className="text-muted">{p.noPhotos}</p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-ink py-14 text-white sm:py-20">
        <div className="container-site">
          <SectionHeading eyebrow={p.eyebrow} title={p.videos} tone="dark" />
          {videos.length ? (
            <ul className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {videos.map((v) => (
                <li key={v.id}>
                  <div className="relative aspect-video overflow-hidden rounded-card bg-brand-deep">
                    <LiteYouTube id={v.youtubeId!} title={v.caption} playLabel={t.home.playVideo} />
                  </div>
                  <p className="mt-3 font-semibold">{v.caption}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-8 text-white/70">{p.noVideos}</p>
          )}
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="container-site grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading eyebrow={p.eyebrow} title={p.inMedia} />
            {press.length ? (
              <ul className="mt-8 divide-y divide-line rounded-card border border-line bg-white">
                {press.map((l) => (
                  <li key={l.id}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-start gap-4 p-5 hover:bg-tint">
                      <Newspaper aria-hidden className="mt-1 size-5 shrink-0 text-brand" />
                      <span className="flex-1">
                        <span className="block font-semibold text-ink group-hover:text-brand">{l.title}</span>
                        <span className="mt-1 block text-sm text-muted">
                          {l.outlet}
                          {l.date && ` · ${formatDate(l.date, locale)}`}
                        </span>
                      </span>
                      <ExternalLink aria-hidden className="size-4 shrink-0 text-muted" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-8 text-muted">{p.noPress}</p>
            )}
          </div>
          <aside className="lg:col-span-5">
            <div className="rounded-card bg-brand p-6 text-white shadow-lift sm:p-8">
              <h2 className="font-display text-2xl font-bold">{p.pressKit}</h2>
              <p className="mt-2 text-white/85">{p.pressKitText}</p>
              {settings.pressKit ? (
                <a href={settings.pressKit.url} download className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full bg-amber px-5 font-display text-sm font-bold text-ink hover:bg-amber-dark">
                  <Download aria-hidden className="size-4" /> {p.download}
                </a>
              ) : (
                <p className="mt-6 text-sm text-white/75">{p.pressKitSoon}</p>
              )}
              {settings.mediaEmail && (
                <p className="mt-6 flex items-center gap-2 border-t border-white/20 pt-5 text-sm">
                  <Mail aria-hidden className="size-4 text-amber" />
                  {p.mediaContact}:{" "}
                  <a href={`mailto:${settings.mediaEmail}`} className="font-semibold underline">
                    {settings.mediaEmail}
                  </a>
                </p>
              )}
            </div>
          </aside>
        </div>
      </section>
      <ContactStrip locale={locale} t={t} />
    </>
  );
}
