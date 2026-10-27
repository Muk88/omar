import { MessageSquare } from "lucide-react";
import type { Dictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/Button";

export function ContactStrip({ locale, t }: { locale: string; t: Dictionary }) {
  return (
    <section className="border-t border-line bg-tint">
      <div className="container-site flex flex-col items-start gap-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-white">
            <MessageSquare aria-hidden className="size-6" />
          </span>
          <div>
            <h2 className="text-2xl font-extrabold text-ink">{t.home.contactTitle}</h2>
            <p className="mt-1 text-muted">{t.home.contactText}</p>
          </div>
        </div>
        <ButtonLink href={`/${locale}/contact`} size="lg" className="w-full sm:w-auto">
          {t.cta.contact}
        </ButtonLink>
      </div>
    </section>
  );
}
