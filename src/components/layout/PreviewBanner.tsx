import { draftMode } from "next/headers";

/** Visible only to staff previewing drafts. */
export async function PreviewBanner({ path }: { path: string }) {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <div role="status" className="relative z-[60] bg-amber text-ink">
      <form action="/admin-preview" method="post" className="container-site flex flex-wrap items-center justify-between gap-2 py-2 text-sm font-semibold">
        <span>Preview mode: you are seeing unpublished drafts.</span>
        <input type="hidden" name="path" value={path} />
        <button type="submit" className="rounded-full bg-ink px-4 py-1.5 text-white hover:bg-brand">
          Exit preview
        </button>
      </form>
    </div>
  );
}
