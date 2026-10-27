"use client";

import Link from "next/link";
import Script from "next/script";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { submitContact, type ContactState } from "@/app/(frontend)/[locale]/contact/actions";
import type { Dictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";

type Labels = Dictionary["pages"]["contact"];
type Props = { locale: string; t: Labels; turnstileSiteKey?: string; defaultType?: "general" | "media" };

const input =
  "mt-1.5 block w-full min-h-12 rounded-xl border border-line bg-white px-4 text-base text-ink shadow-sm transition placeholder:text-muted/60 focus:border-brand focus:ring-2 focus:ring-brand/20 focus:outline-none aria-[invalid=true]:border-red-600";

export function ContactForm({ locale, t, turnstileSiteKey, defaultType = "general" }: Props) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitContact, { status: "idle" });
  const [type, setType] = useState(defaultType);
  const startedAt = useRef(0);
  const statusRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Time-trap starts when the form is first shown in the browser.
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  useEffect(() => {
    if (state.status === "error") {
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]");
      (first ?? statusRef.current)?.focus();
    }
    if (state.status === "success") statusRef.current?.focus();
  }, [state]);

  if (state.status === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-card border border-brand/30 bg-tint p-8 text-center outline-none">
        <CheckCircle2 aria-hidden className="mx-auto size-12 text-brand" />
        <h2 className="mt-4 font-display text-2xl font-bold text-ink">{t.successTitle}</h2>
        <p className="mt-2 text-muted">{t.successText}</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-6 text-sm font-bold text-brand underline">
          {t.another}
        </button>
      </div>
    );
  }

  const err = (k: string) => Boolean(state.errors?.[k]);
  const fieldError = (k: keyof Labels["fieldErrors"]) =>
    err(k) ? (
      <p id={`${k}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-red-700">
        <AlertCircle aria-hidden className="size-4" /> {t.fieldErrors[k]}
      </p>
    ) : null;
  const a11y = (k: string) => ({ "aria-invalid": err(k), "aria-describedby": err(k) ? `${k}-error` : undefined });
  const req = <span className="text-red-700" aria-hidden> *</span>;

  return (
    <form
      ref={formRef}
      noValidate
      className="space-y-5"
      // Submit manually: a plain form action would reset the fields after a validation error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        data.set("startedAt", String(startedAt.current));
        startTransition(() => action(data));
      }}
    >
      {turnstileSiteKey && <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <input type="hidden" name="locale" value={locale} />
      {/* Honeypot: hidden from people and screen readers, bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {state.status === "error" && (
        <div ref={statusRef} tabIndex={-1} role="alert" data-form-alert className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800 outline-none">
          <AlertCircle aria-hidden className="size-5 shrink-0" />
          {t.errors[state.code ?? "server"]}
        </div>
      )}

      <fieldset>
        <legend className="text-sm font-bold text-ink">{t.typeLabel}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {(["general", "media"] as const).map((v) => (
            <label
              key={v}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 font-semibold transition",
                type === v ? "border-brand bg-tint text-brand" : "border-line bg-white text-ink hover:border-brand",
              )}
            >
              <input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} className="size-4 accent-[var(--brand-green)]" />
              {t.types[v]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-bold text-ink">
            {t.name}
            {req}
          </label>
          <input id="name" name="name" autoComplete="name" required maxLength={100} className={input} {...a11y("name")} />
          {fieldError("name")}
        </div>
        <div>
          <label htmlFor="email" className="text-sm font-bold text-ink">
            {t.email}
            {req}
          </label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={200} className={input} {...a11y("email")} />
          {fieldError("email")}
        </div>
        <div>
          <label htmlFor="phone" className="text-sm font-bold text-ink">
            {t.phone}
          </label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={30} placeholder="+254" className={input} {...a11y("phone")} />
          {fieldError("phone")}
        </div>
        {type === "media" && (
          <div>
            <label htmlFor="organisation" className="text-sm font-bold text-ink">
              {t.organisation}
            </label>
            <input id="organisation" name="organisation" autoComplete="organization" maxLength={150} className={input} />
          </div>
        )}
      </div>

      <div>
        <label htmlFor="subject" className="text-sm font-bold text-ink">
          {t.subject}
          {req}
        </label>
        <input id="subject" name="subject" required maxLength={150} className={input} {...a11y("subject")} />
        {fieldError("subject")}
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-bold text-ink">
          {t.message}
          {req}
        </label>
        <textarea id="message" name="message" required rows={6} maxLength={5000} className={cn(input, "py-3")} {...a11y("message")} />
        {fieldError("message")}
      </div>

      <div>
        <label className="flex gap-3 text-sm text-ink">
          <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-[var(--brand-green)]" {...a11y("consent")} />
          <span>
            {t.consent}{" "}
            <Link href={`/${locale}/legal/privacy`} className="font-semibold text-brand underline">
              {t.privacyLink}
            </Link>
            .{req}
          </span>
        </label>
        {fieldError("consent")}
        <p className="mt-3 text-xs text-muted">{t.privacyNote}</p>
      </div>

      {turnstileSiteKey && <div className="cf-turnstile" data-sitekey={turnstileSiteKey} data-language={locale} />}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-amber px-8 font-display font-bold text-ink shadow-[0_8px_24px_-8px_rgb(245_166_35/0.6)] transition hover:-translate-y-0.5 hover:bg-amber-dark disabled:opacity-60 sm:w-auto"
      >
        <Send aria-hidden className="size-4" />
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
