import type { GlobalConfig } from "payload";
import { isStaff } from "../access";
import { revalidateSite } from "../hooks/revalidate";
import { previewUrl } from "../preview";

export const PartyPage: GlobalConfig = {
  slug: "party",
  label: "UDA & the Party page",
  admin: { group: "Pages", preview: (_doc, { locale }) => previewUrl(`/${locale}/uda`) },
  access: { read: () => true, update: isStaff },
  hooks: { afterChange: [({ doc }) => (revalidateSite(), doc)] },
  versions: { drafts: true },
  fields: [
    { name: "intro", type: "textarea", localized: true },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "role", label: "His role as Secretary General", type: "richText", localized: true },
    {
      name: "agenda",
      label: "Party agenda points",
      type: "array",
      admin: { description: "Use the party's official wording." },
      fields: [
        { name: "title", type: "text", required: true, localized: true },
        { name: "text", type: "textarea", localized: true },
      ],
    },
  ],
};
