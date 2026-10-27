import type { GlobalConfig } from "payload";
import { isStaff } from "../access";
import { revalidateSite } from "../hooks/revalidate";
import { previewUrl } from "../preview";

export const HomePage: GlobalConfig = {
  slug: "home",
  label: "Home page",
  admin: { group: "Pages", preview: (_doc, { locale }) => previewUrl(`/${locale}`) },
  access: { read: () => true, update: isStaff },
  hooks: { afterChange: [({ doc }) => (revalidateSite(), doc)] },
  versions: { drafts: true },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Hero",
          fields: [
            { name: "eyebrow", label: "Small badge text", type: "text", localized: true },
            { name: "tagline", label: "Headline (use | to split onto two lines)", type: "text", localized: true },
            { name: "intro", type: "textarea", localized: true },
            { name: "portrait", label: "Portrait (cut-out PNG/WebP with transparent background works best)", type: "upload", relationTo: "media" },
            { name: "videoThumb", label: "Featured video card image", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "About strip",
          fields: [
            { name: "aboutHeading", type: "text", localized: true },
            { name: "aboutBody", type: "textarea", localized: true },
            { name: "aboutImage", type: "upload", relationTo: "media" },
          ],
        },
        {
          label: "Key numbers",
          fields: [
            {
              name: "keyNumbers",
              type: "array",
              maxRows: 4,
              admin: { description: "Verified figures only." },
              fields: [
                {
                  type: "row",
                  fields: [
                    { name: "value", type: "number", required: true },
                    { name: "prefix", type: "text" },
                    { name: "suffix", type: "text" },
                  ],
                },
                { name: "label", type: "text", required: true, localized: true },
              ],
            },
          ],
        },
        {
          label: "Featured video",
          fields: [
            { name: "youtubeUrl", label: "YouTube link", type: "text" },
            { name: "videoTitle", type: "text", localized: true },
          ],
        },
      ],
    },
  ],
};
