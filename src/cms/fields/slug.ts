import type { CollectionSlug, Field } from "payload";

export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** URL slug, generated from the title when left empty. Adds -2, -3… when the slug is already taken. */
export const slugField = (from = "title"): Field => ({
  name: "slug",
  type: "text",
  unique: true,
  index: true,
  admin: { position: "sidebar", description: "Web address of this page. Leave empty to generate it from the title." },
  hooks: {
    beforeValidate: [
      async ({ value, data, req, collection, originalDoc }) => {
        const source = typeof value === "string" && value.trim() ? value : data?.[from];
        if (typeof source !== "string" || !collection) return value;
        const base = slugify(source) || "item";
        for (let n = 1; ; n++) {
          const candidate = n === 1 ? base : `${base}-${n}`;
          const { totalDocs } = await req.payload.count({
            collection: collection.slug as CollectionSlug,
            where: { and: [{ slug: { equals: candidate } }, ...(originalDoc?.id ? [{ id: { not_equals: originalDoc.id } }] : [])] },
            overrideAccess: true,
            req,
          });
          if (totalDocs === 0) return candidate;
        }
      },
    ],
  },
});
