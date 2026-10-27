import type { CollectionConfig } from "payload";
import sharp from "sharp";
import { isStaff } from "../access";
import { revalidateHooks } from "../hooks/revalidate";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Image", plural: "Media library" },
  admin: { group: "Media", defaultColumns: ["filename", "alt", "updatedAt"], description: "Photos used across the website. Large photos are resized and optimised automatically." },
  access: { read: () => true, create: isStaff, update: isStaff, delete: isStaff },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    focalPoint: true,
    formatOptions: { format: "webp", options: { quality: 82 } },
    resizeOptions: { width: 2400, withoutEnlargement: true },
    imageSizes: [
      { name: "thumb", width: 480, formatOptions: { format: "webp", options: { quality: 75 } } },
      { name: "card", width: 960, formatOptions: { format: "webp", options: { quality: 80 } } },
    ],
    adminThumbnail: "thumb",
  },
  hooks: {
    ...revalidateHooks,
    // Tiny blurred preview shown while the full image loads on slow networks.
    beforeChange: [
      async ({ data, req }) => {
        const file = req.file;
        if (file?.data && file.mimetype?.startsWith("image/")) {
          const buf = await sharp(file.data).resize(16).webp({ quality: 40 }).toBuffer();
          data.blurDataURL = `data:image/webp;base64,${buf.toString("base64")}`;
        }
        return data;
      },
    ],
  },
  fields: [
    { name: "blurDataURL", type: "text", admin: { hidden: true } },
    { name: "alt", label: "Description (for screen readers)", type: "text", required: true, localized: true },
    { name: "caption", type: "text", localized: true },
    { name: "credit", label: "Photo credit", type: "text" },
  ],
};
