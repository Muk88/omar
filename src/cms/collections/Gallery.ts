import type { CollectionConfig } from "payload";
import { staffOnly } from "./shared";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "Gallery item", plural: "Photo & video gallery" },
  admin: { useAsTitle: "caption", group: "Media", defaultColumns: ["caption", "type", "album", "date"] },
  ...staffOnly,
  defaultSort: "-date",
  fields: [
    {
      name: "type",
      type: "select",
      required: true,
      defaultValue: "photo",
      options: [
        { label: "Photo", value: "photo" },
        { label: "Video (YouTube)", value: "video" },
      ],
    },
    { name: "image", type: "upload", relationTo: "media", admin: { condition: (_, s) => s.type === "photo" } },
    { name: "youtubeUrl", label: "YouTube link", type: "text", admin: { condition: (_, s) => s.type === "video" } },
    { name: "caption", type: "text", required: true, localized: true },
    { name: "album", type: "text", admin: { position: "sidebar" } },
    { name: "date", type: "date", admin: { position: "sidebar" } },
  ],
};
