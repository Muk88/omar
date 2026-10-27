import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";

/** Strips control characters (keeps newlines/tabs) and trims. React escapes output; this keeps stored data clean. */
const clean = (v: unknown) =>
  String(v ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();

export const contactSchema = z.object({
  type: z.enum(["general", "media"]),
  name: z.string().min(2).max(100),
  email: z.email().max(200),
  phone: z
    .string()
    .max(30)
    .regex(/^[+\d\s()-]*$/)
    .optional()
    .or(z.literal("")),
  organisation: z.string().max(150).optional().or(z.literal("")),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(5000),
  consent: z.literal("on"),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const readForm = (fd: FormData) =>
  Object.fromEntries(["type", "name", "email", "phone", "organisation", "subject", "message", "consent"].map((k) => [k, clean(fd.get(k))]));

/** Salted hash so the raw IP address is never stored. */
export const hashIp = (ip: string) =>
  createHash("sha256")
    .update(`${process.env.PAYLOAD_SECRET ?? ""}:${ip}`)
    .digest("hex")
    .slice(0, 32);

/** Cloudflare Turnstile check. Skipped when no secret is configured. */
export async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  return Boolean(((await res.json()) as { success?: boolean }).success);
}

/** Sends the notification email through Resend. Without an API key it only logs (development). */
export async function notifyOffice(input: ContactInput, to: string) {
  const key = process.env.RESEND_API_KEY;
  const label = input.type === "media" ? "Media inquiry" : "Website message";
  const text = [
    `${label} from ${input.name} <${input.email}>`,
    input.phone && `Phone: ${input.phone}`,
    input.organisation && `Organisation: ${input.organisation}`,
    `Subject: ${input.subject}`,
    "",
    input.message,
    "",
    "Reply directly to this email to answer the sender. Full list: /admin/collections/messages",
  ]
    .filter((l) => l !== undefined && l !== "")
    .join("\n");

  if (!key || !to) {
    console.info(`[contact] Email not sent (RESEND_API_KEY or recipient missing). ${label}: ${input.subject}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Hassan Omar website <onboarding@resend.dev>",
      to: to.split(",").map((s) => s.trim()),
      reply_to: input.email,
      subject: `[${label}] ${input.subject}`.slice(0, 200),
      text,
    }),
  });
  if (!res.ok) console.error("[contact] Resend error", res.status, await res.text());
}
