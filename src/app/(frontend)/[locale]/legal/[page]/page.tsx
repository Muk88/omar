import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageContext } from "@/lib/page";
import { getLegal } from "@/lib/content";
import { locales } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { RichText } from "@/components/ui/RichText";
import { formatDate } from "@/lib/utils";

const pages = ["privacy", "terms", "cookies"] as const;
type LegalPage = (typeof pages)[number];
const isLegalPage = (p: string): p is LegalPage => (pages as readonly string[]).includes(p);

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.flatMap((locale) => pages.map((page) => ({ locale, page })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/legal/[page]">): Promise<Metadata> {
  const { t } = await pageContext(params);
  const { page } = await params;
  return isLegalPage(page) ? { title: t.footer[page] } : {};
}

export default async function LegalPage({ params }: PageProps<"/[locale]/legal/[page]">) {
  const { locale, t } = await pageContext(params);
  const { page } = await params;
  if (!isLegalPage(page)) notFound();
  const legal = await getLegal(locale);
  const body = legal[page];

  return (
    <>
      <PageHeader
        eyebrow={t.pages.legal.eyebrow}
        title={t.footer[page]}
        intro={legal.lastUpdated ? `${t.pages.legal.lastUpdated}: ${formatDate(legal.lastUpdated, locale)}` : undefined}
        crumbLabel={t.pages.breadcrumb}
        crumbs={[{ label: t.nav.home, href: `/${locale}` }, { label: t.footer[page] }]}
      />
      <section className="py-14 sm:py-20">
        <div className="container-site max-w-3xl">
          {body?.root?.children?.length ? <RichText data={body} /> : <p className="text-muted">{t.pages.legal.pending}</p>}
        </div>
      </section>
    </>
  );
}
