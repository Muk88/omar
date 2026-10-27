import { revalidatePath } from "next/cache";

/** Refresh the static public pages after any content change. The site is small, so purge everything. */
export const revalidateSite = () => {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Not inside a Next.js request (e.g. a CLI script): nothing to revalidate.
  }
};

export const revalidateHooks = {
  afterChange: [({ doc }: { doc: unknown }) => (revalidateSite(), doc)],
  afterDelete: [({ doc }: { doc: unknown }) => (revalidateSite(), doc)],
};
