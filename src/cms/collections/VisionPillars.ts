import type { CollectionConfig } from "payload";
import { slugField } from "../fields/slug";
import { staffOnly } from "./shared";

export const pillarIcons = ["briefcase", "anchor", "heart-pulse", "graduation-cap", "droplets", "building", "palmtree", "shield", "users"] as const;

export const VisionPillars: CollectionConfig = {
  slug: "pillars",
  labels: { singular: "Vision pillar", plural: "Vision pillars" },
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "order", "featured"] },
  ...staffOnly,
  defaultSort: "order",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "summary", type: "textarea", localized: true },
    { name: "body", label: "Full plan", type: "richText", localized: true, admin: { description: "Publish only approved policy text." } },
    slugField(),
    { name: "icon", type: "select", defaultValue: "briefcase", options: pillarIcons.map((v) => ({ label: v, value: v })), admin: { position: "sidebar" } },
    { name: "order", type: "number", defaultValue: 0, admin: { position: "sidebar" } },
    { name: "featured", label: "Show on home page", type: "checkbox", defaultValue: true, admin: { position: "sidebar" } },
  ],
};
