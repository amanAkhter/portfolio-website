"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type PdfUploadFieldProps = {
  value: string;
  fileName: string;
  onChange: (url: string, fileName: string) => void;
  area: string;
};

// same presign-then-PUT flow as MediaUploadField, just
// without recording a media/{id} doc — the résumé isn't part of the general
// media library, its url/filename live directly on site/resume
export function PdfUploadField({
  value,
  fileName,
  onChange,
  area,
}: PdfUploadFieldProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setPending(true);
    setError(null);
    try {
      const presignRes = await fetch("/api/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area,
          filename: file.name,
          contentType: file.type,
          contentLength: file.size,
        }),
      });
      if (!presignRes.ok) throw new Error("Failed to request upload URL");
      const { uploadUrl, publicUrl } = await presignRes.json();

      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("Upload to storage failed");

      onChange(publicUrl, file.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <p className="text-sm text-foreground">{fileName || "résumé.pdf"}</p>
      ) : null}

      <label>
        <input
          type="file"
          accept="application/pdf"
          className="hidden"
          disabled={pending}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          asChild
          disabled={pending}
        >
          <span>
            <Upload className="size-4" />
            {pending ? "Uploading…" : value ? "Replace" : "Upload PDF"}
          </span>
        </Button>
      </label>

      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}
