/** Preview button URL for drafts. /admin-preview checks the editor is signed in, then enables Next.js draft mode. */
export const previewUrl = (path: string) => `/admin-preview?path=${encodeURIComponent(path)}`;
