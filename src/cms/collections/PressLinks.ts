import type { CollectionConfig } from "payload";
import { staffOnly } from "./shared";

export const PressLinks: CollectionConfig = {
  slug: "press-links",
  labels: { singular: "Media mention", plural: "In the media" },
  admin: { useAsTitle: "title", group: "Content", defaultColumns: ["title", "outlet", "date"] },
  ...staffOnly,
  defaultSort: "-date",
  fields: [
    { name: "title", type: "text", required: true },
    { name: "outlet", label: "Media outlet", type: "text", required: true },
    { name: "url", type: "text", required: true },
    { name: "date", type: "date" },
  ],
};
