const crypto = require("node:crypto");
const { z } = require("zod");
const config = require("./config");
const { store } = require("./store");
const { baseContext } = require("./routes/context");
const { sendMail } = require("./mail");
const supabase = require("./supabase");

const MIN_FILL_MS = 3000; // humans take longer than this to fill the form
const MAX_PER_HOUR = 5; // per connection (salted IP hash)

/** Strips control characters (keeps newlines/tabs) and trims. Templates escape output; this keeps stored data clean. */
const clean = (v) =>
  String(v ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();

const schema = z.object({
  type: z.enum(["general", "media"]),
  name: z.string().min(2).max(100),
  email: z.email().max(200),
  phone: z.string().max(30).regex(/^[+\d\s()-]*$/),
  organisation: z.string().max(150),
  subject: z.string().min(3).max(150),
  message: z.string().min(10).max(5000),
  consent: z.literal("on"),
});

const FIELDS = ["type", "name", "email", "phone", "organisation", "subject", "message", "consent"];

const emptyForm = (req) => ({ values: { type: req.query.type === "media" ? "media" : "general" }, errors: {}, code: "", startedAt: Date.now() });

/** Salted hash so the raw IP address is never stored. */
const hashIp = (ip) => crypto.createHash("sha256").update(`${config.sessionSecret}:${ip}`).digest("hex").slice(0, 32);

async function verifyTurnstile(token, ip) {
  if (!config.turnstile.secret) return true;
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret: config.turnstile.secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    });
    return Boolean((await res.json()).success);
  } catch {
    return false;
  }
}

async function notifyOffice(input) {
  const site = store.getDoc("pages").site || {};
  const to = input.type === "media" ? config.mediaTo || site.mediaEmail || config.contactTo : config.contactTo || site.email;
  const label = input.type === "media" ? "Media inquiry" : "Website message";
  const text = [
    `${label} from ${input.name} <${input.email}>`,
    input.phone && `Phone: ${input.phone}`,
    input.organisation && `Organisation: ${input.organisation}`,
    `Subject: ${input.subject}`,
    "",
    input.message,
    "",
    `Reply to this email to answer the sender. All messages: ${config.siteUrl}/admin/messages`,
  ]
    .filter((l) => l !== undefined && l !== "")
    .join("\n");
  await sendMail({ to, replyTo: input.email, subject: `[${label}] ${input.subject}`.slice(0, 200), text });
}

async function handle(req, res) {
  const locale = req.params.locale;
  const done = () => res.redirect(303, `/${locale}/contact?sent=1`);

  // Bots: a filled honeypot or an instant submission get the normal "sent" page, so they learn nothing.
  const started = Number(req.body.startedAt);
  if (req.body.website || !started || Date.now() - started < MIN_FILL_MS) return done();

  const values = Object.fromEntries(FIELDS.map((k) => [k, clean(req.body[k])]));
  const fail = (status, code, errors = {}) =>
    res.status(status).render("pages/contact.njk", { ...baseContext(req, res), form: { values, errors, code, startedAt: started }, sent: false });

  const parsed = schema.safeParse(values);
  if (!parsed.success) {
    return fail(422, "invalid", Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), true])));
  }

  const ip = req.ip || "unknown";
  if (!(await verifyTurnstile(clean(req.body["cf-turnstile-response"]), ip))) return fail(422, "captcha");

  const ipHash = hashIp(ip);
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();
  const recent = store.all("messages").filter((m) => m.ipHash === ipHash && m.createdAt > hourAgo).length;
  if (recent >= MAX_PER_HOUR) return fail(429, "rate");

  const input = parsed.data;
  try {
    const { consent: _consent, ...data } = input;
    const savedMsg = store.insert("messages", { ...data, status: "new", notes: "", consentAt: new Date().toISOString(), locale, ipHash });
    supabase.saveMessage(savedMsg).catch(() => {});
  } catch (err) {
    console.error("[contact] could not save message", err);
    return fail(500, "server");
  }
  // The message is saved; an email failure must not show an error to the sender.
  notifyOffice(input).catch((err) => console.error("[contact] email failed", err.message));
  return done();
}

module.exports = { handle, emptyForm, schema, hashIp, MIN_FILL_MS, MAX_PER_HOUR };
