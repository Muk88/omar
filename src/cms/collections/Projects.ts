import type { CollectionConfig } from "payload";
import { slugField } from "../fields/slug";
import { publishable } from "./shared";
import { previewUrl } from "../preview";

export const projectCategories = [
  { label: "Youth & jobs", value: "youth" },
  { label: "Education", value: "education" },
  { label: "Health", value: "health" },
  { label: "Human rights & justice", value: "rights" },
  { label: "Community", value: "community" },
  { label: "Legislation", value: "legislation" },
] as const;

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Project", plural: "Projects & initiatives" },
  admin: { useAsTitle: "title", group: "Content", preview: (doc, { locale }) => previewUrl(`/${locale}/projects/${doc.slug}`), defaultColumns: ["title", "category", "status", "_status"] },
  ...publishable,
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "summary", type: "textarea", localized: true },
    { name: "coverImage", type: "upload", relationTo: "media" },
    { name: "goal", type: "textarea", localized: true },
    { name: "location", type: "text" },
    { name: "impact", type: "richText", localized: true, admin: { description: "Only verified results. Cite sources where possible." } },
    { name: "gallery", type: "upload", relationTo: "media", hasMany: true },
    slugField(),
    { name: "category", type: "select", required: true, options: [...projectCategories], admin: { position: "sidebar" } },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "ongoing",
      options: [
        { label: "Planned", value: "planned" },
        { label: "Ongoing", value: "ongoing" },
        { label: "Completed", value: "completed" },
      ],
      admin: { position: "sidebar" },
    },
  ],
};
