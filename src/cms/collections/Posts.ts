import type { CollectionConfig } from "payload";
import { slugField } from "../fields/slug";
import { publishable } from "./shared";
import { previewUrl } from "../preview";

export const postCategories = [
  { label: "News", value: "news" },
  { label: "Press statement", value: "press-statement" },
  { label: "Speech", value: "speech" },
  { label: "UDA / Party", value: "party" },
  { label: "Mombasa", value: "mombasa" },
] as const;

export const Posts: CollectionConfig = {
  slug: "posts",
  labels: { singular: "News post", plural: "News & press" },
  admin: { useAsTitle: "title", group: "Content", preview: (doc, { locale }) => previewUrl(`/${locale}/news/${doc.slug}`), defaultColumns: ["title", "category", "publishedAt", "_status"] },
  ...publishable,
  defaultSort: "-publishedAt",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "excerpt", label: "Short summary", type: "textarea", localized: true, maxLength: 280 },
    { name: "coverImage", type: "upload", relationTo: "media" },
    { name: "content", type: "richText", localized: true },
    slugField(),
    { name: "category", type: "select", required: true, defaultValue: "news", options: [...postCategories], admin: { position: "sidebar" } },
    { name: "tags", type: "text", hasMany: true, admin: { position: "sidebar" } },
    { name: "publishedAt", label: "Publication date", type: "date", required: true, defaultValue: () => new Date(), admin: { position: "sidebar", date: { pickerAppearance: "dayAndTime" } } },
    { name: "featured", label: "Show on home page", type: "checkbox", defaultValue: false, admin: { position: "sidebar" } },
  ],
};
