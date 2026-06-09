"use client";

import { Upload, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { recordMedia } from "./actions";

type MediaUploadFieldProps = {
  value: string;
  onChange: (url: string) => void;
  area: string;
};

// presign → direct PUT to R2 → record the media/{id} doc (
// uploads never route through the app server's body)
export function MediaUploadField({
  value,
  onChange,
  area,
}: MediaUploadFieldProps) {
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
      const { key, uploadUrl, publicUrl } = await presignRes.json();

      const uploadRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!uploadRes.ok) throw new Error("Upload to storage failed");

      await recordMedia({
        r2Key: key,
        url: publicUrl,
        alt: "",
        contentType: file.type,
        size: file.size,
        createdAt: new Date().toISOString(),
      });

      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      {value ? (
        <div className="relative w-fit">
          {/* biome-ignore lint/performance/noImgElement: admin-only preview of an arbitrary R2 URL, next/image's remote-pattern allowlist isn't worth it here */}
          <img
            src={value}
            alt=""
            className="h-32 w-32 rounded-lg border border-border object-cover"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-1 right-1 bg-background/80"
            onClick={() => onChange("")}
            aria-label="Remove image"
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : null}

      <label>
        <input
          type="file"
          accept="image/*"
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
            {pending ? "Uploading…" : value ? "Replace" : "Upload image"}
          </span>
        </Button>
      </label>

      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}
