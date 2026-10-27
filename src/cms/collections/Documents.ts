import type { CollectionConfig } from "payload";
import { isStaff } from "../access";

export const Documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Document", plural: "Documents (PDF)" },
  admin: { group: "Media", useAsTitle: "title", description: "Downloadable PDFs: profile, manifesto, press kit." },
  access: { read: () => true, create: isStaff, update: isStaff, delete: isStaff },
  upload: { staticDir: "media/documents", mimeTypes: ["application/pdf", "application/zip"] },
  fields: [{ name: "title", type: "text", required: true, localized: true }],
};
