import type { CollectionConfig } from "payload";
import { isStaff, publishedOrStaff } from "../access";
import { revalidateHooks } from "../hooks/revalidate";

/** Drafts, preview and scheduled publishing for public content. */
export const publishable: Pick<CollectionConfig, "versions" | "access" | "hooks"> = {
  hooks: revalidateHooks,
  versions: { drafts: { schedulePublish: true }, maxPerDoc: 25 },
  access: { read: publishedOrStaff, create: isStaff, update: isStaff, delete: isStaff },
};

export const staffOnly: Pick<CollectionConfig, "access" | "hooks"> = {
  hooks: revalidateHooks,
  access: { read: () => true, create: isStaff, update: isStaff, delete: isStaff },
};
