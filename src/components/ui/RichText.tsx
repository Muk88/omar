import { RichText as LexicalRichText } from "@payloadcms/richtext-lexical/react";
import type { RichTextData } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Renders CMS rich text with the site's typography. */
export function RichText({ data, className }: { data: RichTextData; className?: string }) {
  if (!data?.root?.children?.length) return null;
  return <LexicalRichText data={data} className={cn("prose-site", className)} />;
}
