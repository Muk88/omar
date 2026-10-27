import type { GlobalConfig } from "payload";
import { isStaff } from "../access";
import { revalidateSite } from "../hooks/revalidate";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings & contacts",
  admin: { group: "Settings" },
  access: { read: () => true, update: isStaff },
  hooks: { afterChange: [({ doc }) => (revalidateSite(), doc)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Contact details",
          fields: [
            { name: "phone", type: "text" },
            { name: "email", type: "email" },
            { name: "mediaEmail", label: "Media inquiries email", type: "email" },
            { name: "address", type: "textarea", localized: true },
            { name: "mapEmbedUrl", label: "Map link (OpenStreetMap embed URL)", type: "text" },
            { name: "whatsapp", label: "WhatsApp number (international format, e.g. 2547XXXXXXXX)", type: "text" },
          ],
        },
        {
          label: "Social media",
          fields: [
            {
              name: "socials",
              type: "array",
              fields: [
                {
                  name: "platform",
                  type: "select",
                  required: true,
                  options: ["x", "facebook", "instagram", "tiktok", "youtube"].map((v) => ({ label: v, value: v })),
                },
                { name: "url", type: "text", required: true },
                { name: "handle", type: "text" },
              ],
            },
          ],
        },
        {
          label: "Documents",
          fields: [
            { name: "profilePdf", label: "Profile PDF", type: "upload", relationTo: "documents" },
            { name: "manifestoPdf", label: "Manifesto PDF", type: "upload", relationTo: "documents" },
            { name: "pressKit", label: "Press kit", type: "upload", relationTo: "documents" },
          ],
        },
        {
          label: "Legal & party",
          fields: [
            { name: "publishedBy", label: "“Published by” line (footer)", type: "text", localized: true },
            { name: "partyUrl", label: "UDA official website", type: "text" },
          ],
        },
      ],
    },
  ],
};
