import type { GlobalConfig } from "payload";
import { isStaff } from "../access";
import { revalidateSite } from "../hooks/revalidate";
import { previewUrl } from "../preview";

export const AboutPage: GlobalConfig = {
  slug: "about",
  label: "About page",
  admin: { group: "Pages", preview: (_doc, { locale }) => previewUrl(`/${locale}/about`) },
  access: { read: () => true, update: isStaff },
  hooks: { afterChange: [({ doc }) => (revalidateSite(), doc)] },
  versions: { drafts: true },
  fields: [
    { name: "intro", type: "textarea", localized: true },
    { name: "portrait", type: "upload", relationTo: "media" },
    { name: "biography", type: "richText", localized: true },
    {
      name: "values",
      type: "array",
      fields: [
        { name: "title", type: "text", required: true, localized: true },
        { name: "text", type: "textarea", localized: true },
      ],
    },
    { name: "personalStory", type: "richText", localized: true },
    { name: "storyImage", type: "upload", relationTo: "media" },
  ],
};
