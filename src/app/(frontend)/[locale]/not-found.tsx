import Link from "next/link";
import en from "@/i18n/dictionaries/en.json";

/** Branded 404. Rendered inside the locale layout (navbar and footer stay visible). */
export default function NotFound() {
  const t = en.notFound;
  return (
    <section className="relative isolate overflow-hidden bg-[#f4f8f3]">
      <div className="container-site flex min-h-[60svh] flex-col items-start justify-center py-20">
        <p className="font-poster text-[28vw] leading-none text-brand/15 sm:text-[12rem]" aria-hidden>
          404
        </p>
        <h1 className="-mt-6 font-poster text-5xl text-ink uppercase sm:text-6xl">{t.title}</h1>
        <p className="mt-4 max-w-md text-muted">{t.text}</p>
        <Link href="/" className="mt-8 inline-flex min-h-12 items-center rounded-full bg-amber px-7 font-display font-semibold text-ink hover:bg-amber-dark">
          {t.home}
        </Link>
      </div>
    </section>
  );
}
