import config from "@payload-config";
import { draftMode, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

/** Only same-site paths like "/en/news/slug": blocks open redirects such as "//evil.com". */
const safePath = (p: string | null) => (p && /^\/(en|sw)(\/[\w\-/]*)?$/.test(p) ? p : null);

/** Enables draft mode for signed-in staff, then opens the page being previewed. */
export async function GET(request: Request) {
  const path = safePath(new URL(request.url).searchParams.get("path"));
  if (!path) return new Response("Invalid preview path", { status: 400 });

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) return new Response("Sign in to the admin panel to preview drafts.", { status: 401 });

  (await draftMode()).enable();
  redirect(path);
}

/** Exit preview (posted from the preview banner). */
export async function POST(request: Request) {
  (await draftMode()).disable();
  const form = await request.formData();
  redirect(safePath(String(form.get("path") ?? "")) ?? "/");
}
