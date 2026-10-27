import type { CollectionConfig } from "payload";
import { slugField } from "../fields/slug";
import { publishable } from "./shared";
import { previewUrl } from "../preview";

export const Events: CollectionConfig = {
  slug: "events",
  labels: { singular: "Event", plural: "Events" },
  admin: { useAsTitle: "title", group: "Content", preview: (doc, { locale }) => previewUrl(`/${locale}/events/${doc.slug}`), defaultColumns: ["title", "startDate", "scope", "_status"] },
  ...publishable,
  defaultSort: "startDate",
  fields: [
    { name: "title", type: "text", required: true, localized: true },
    { name: "summary", type: "textarea", localized: true },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "description", type: "richText", localized: true },
    {
      type: "row",
      fields: [
        { name: "startDate", type: "date", required: true, admin: { date: { pickerAppearance: "dayAndTime" } } },
        { name: "endDate", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
      ],
    },
    {
      name: "location",
      type: "group",
      fields: [
        { name: "venue", type: "text" },
        { name: "town", type: "text", defaultValue: "Mombasa" },
        { name: "mapUrl", label: "Map link (Google Maps / OpenStreetMap)", type: "text" },
      ],
    },
    slugField(),
    {
      name: "scope",
      label: "Type",
      type: "select",
      defaultValue: "mombasa",
      options: [
        { label: "Mombasa", value: "mombasa" },
        { label: "UDA nationwide", value: "national" },
      ],
      admin: { position: "sidebar" },
    },
  ],
};
