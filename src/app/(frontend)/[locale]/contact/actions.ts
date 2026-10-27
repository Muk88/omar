"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload } from "payload";
import { contactSchema, hashIp, notifyOffice, readForm, verifyTurnstile } from "@/lib/server/contact";

export type ContactState = {
  status: "idle" | "success" | "error";
  errors?: Partial<Record<string, true>>;
  code?: "invalid" | "rate" | "captcha" | "server";
};

const MIN_FILL_MS = 3000; // humans take longer than this to fill the form
const MAX_PER_HOUR = 5;

export async function submitContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  // Bots: a filled honeypot or an instant submission gets a fake success, so they learn nothing.
  const started = Number(formData.get("startedAt"));
  if (formData.get("website") || !started || Date.now() - started < MIN_FILL_MS) return { status: "success" };

  const parsed = contactSchema.safeParse(readForm(formData));
  if (!parsed.success) {
    const errors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), true as const]));
    return { status: "error", code: "invalid", errors };
  }
  const input = parsed.data;

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (!(await verifyTurnstile(String(formData.get("cf-turnstile-response") ?? ""), ip))) {
    return { status: "error", code: "captcha" };
  }

  try {
    const payload = await getPayload({ config });
    const ipHash = hashIp(ip);
    const { totalDocs } = await payload.count({
      collection: "messages",
      where: { and: [{ ipHash: { equals: ipHash } }, { createdAt: { greater_than: new Date(Date.now() - 3600_000).toISOString() } }] },
    });
    if (totalDocs >= MAX_PER_HOUR) return { status: "error", code: "rate" };

    await payload.create({
      collection: "messages",
      overrideAccess: true,
      data: {
        ...input,
        phone: input.phone || undefined,
        organisation: input.organisation || undefined,
        status: "new",
        consentAt: new Date().toISOString(),
        locale: String(formData.get("locale") ?? "en").slice(0, 2),
        ipHash,
      },
    });

    const settings = await payload.findGlobal({ slug: "site-settings", depth: 0 });
    const to =
      input.type === "media"
        ? process.env.MEDIA_TO_EMAIL || settings.mediaEmail || process.env.CONTACT_TO_EMAIL || ""
        : process.env.CONTACT_TO_EMAIL || settings.email || "";
    await notifyOffice(input, to);
    return { status: "success" };
  } catch (err) {
    console.error("[contact] submit failed", err);
    return { status: "error", code: "server" };
  }
}
