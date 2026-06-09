"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
};

// Tiptap for genuinely long-form/narrative fields — the only
// writer is the gated admin, so StarterKit's own schema is the trust
// boundary, no separate sanitizer needed
export function RichTextEditor({ value, onChange }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        class:
          "min-h-32 rounded-lg border border-input bg-transparent px-3 py-2 text-foreground outline-none focus-visible:border-ring [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5",
      },
    },
  });

  return <EditorContent editor={editor} />;
}
