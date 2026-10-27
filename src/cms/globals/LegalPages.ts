import type { GlobalConfig } from "payload";
import { isStaff } from "../access";
import { revalidateSite } from "../hooks/revalidate";

export const LegalPages: GlobalConfig = {
  slug: "legal",
  label: "Legal pages",
  admin: { group: "Pages", description: "Have these reviewed by legal counsel before publishing." },
  access: { read: () => true, update: isStaff },
  hooks: { afterChange: [({ doc }) => (revalidateSite(), doc)] },
  fields: [
    { name: "lastUpdated", type: "date", admin: { date: { pickerAppearance: "dayOnly" } } },
    {
      type: "tabs",
      tabs: [
        { label: "Privacy Policy", fields: [{ name: "privacy", type: "richText", localized: true }] },
        { label: "Terms of Use", fields: [{ name: "terms", type: "richText", localized: true }] },
        { label: "Cookie Notice", fields: [{ name: "cookies", type: "richText", localized: true }] },
      ],
    },
  ],
};
