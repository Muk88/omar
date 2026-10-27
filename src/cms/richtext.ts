import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

const textNode = (text: string) => ({ type: "text", text, format: 0, detail: 0, mode: "normal", style: "", version: 1 });

/** Builds a Lexical rich-text value from plain paragraphs (used by the seed). Lines starting with "## " become headings. */
export const toRichText = (paragraphs: string[]): SerializedEditorState =>
  ({
    root: {
      type: "root",
      format: "",
      indent: 0,
      version: 1,
      direction: "ltr",
      children: paragraphs.map((text) =>
        text.startsWith("## ")
          ? { type: "heading", tag: "h2", format: "", indent: 0, version: 1, direction: "ltr", children: [textNode(text.slice(3))] }
          : { type: "paragraph", format: "", indent: 0, version: 1, direction: "ltr", textFormat: 0, textStyle: "", children: [textNode(text)] },
      ),
    },
  }) as unknown as SerializedEditorState;
