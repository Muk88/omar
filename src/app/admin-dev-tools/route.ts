import config from "@payload-config";
import { generateImportMap, getPayload } from "payload";
import { generateTypes } from "payload/node";
import { seed } from "@/cms/seed";

/**
 * Development-only helpers (the `payload` CLI currently fails on Node 22.22 because of a tsx/undici loader clash).
 * With `npm run dev` running:
 *   npm run cms:generate  → regenerate the admin import map and src/payload-types.ts after changing CMS fields
 *   npm run cms:seed      → replace all content (not users) with the starter content
 */
export async function GET(request: Request) {
  if (process.env.NODE_ENV !== "development") return new Response("Not found", { status: 404 });
  const resolved = await config;
  if (new URL(request.url).searchParams.has("seed")) {
    return new Response(await seed(await getPayload({ config: resolved })));
  }
  await generateImportMap(resolved, { force: true, log: true });
  await generateTypes(resolved, { log: true });
  return new Response("Import map and types regenerated.");
}
