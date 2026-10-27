import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

/** Builds a Lexical rich-text value from plain paragraphs (used by the seed). */
export const toRichText = (paragraphs: string[]): SerializedEditorState =>
  ({
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: paragraphs.map((text) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr",
        textFormat: 0,
        textStyle: "",
        children: [{ type: "text", text, format: 0, detail: 0, mode: "normal", style: "", version: 1 }],
      })),
    },
  }) as unknown as SerializedEditorState;
