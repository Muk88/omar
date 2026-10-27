import type { CollectionConfig } from "payload";
import { staffOnly } from "./shared";

export const timelineRoles = [
  { label: "Student leadership", value: "student" },
  { label: "Law & human rights", value: "rights" },
  { label: "Senate", value: "senate" },
  { label: "EALA", value: "eala" },
  { label: "UDA", value: "uda" },
] as const;

export const Timeline: CollectionConfig = {
  slug: "timeline",
  labels: { singular: "Timeline item", plural: "Timeline / track record" },
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "period", "role", "order"] },
  ...staffOnly,
  defaultSort: "order",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "period", label: "Period (e.g. 2013 – 2017)", type: "text", required: true },
    { name: "description", type: "textarea", localized: true },
    {
      name: "highlights",
      label: "Key achievements in this role",
      type: "array",
      admin: { description: "Verified achievements only." },
      fields: [{ name: "text", type: "text", required: true, localized: true }],
    },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "role", type: "select", required: true, options: [...timelineRoles], admin: { position: "sidebar" } },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar", description: "Lower numbers appear first." } },
  ],
};
