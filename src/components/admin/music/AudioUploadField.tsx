"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const ACCEPT = "audio/mpeg,audio/mp4,audio/x-m4a,.mp3,.m4a";
const ACCEPT_EXTENSIONS = [".mp3", ".m4a"];
const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20MB — no server-side cap exists today

export type AudioUploadValue = {
  url: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
};

type AudioUploadFieldProps = {
  value?: AudioUploadValue;
  onChange: (value: AudioUploadValue) => void;
};

function isAcceptedFile(file: File): boolean {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  if (ACCEPT_EXTENSIONS.includes(extension)) return true;
  return file.type === "audio/mpeg" || file.type === "audio/mp4";
}

// same presign-then-PUT flow as PdfUploadField/MediaUploadField, with a
// client-side type/size gate since the presign endpoint has no allowlist
// (accepted tradeoff for this authenticated upload path)
export function AudioUploadField({ value, onChange }: AudioUploadFieldProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    if (!isAcceptedFile(file)) {
      setError("Only .mp3 or .m4a files are supported.");
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError("File is too large — 20MB max.");
      return;
    }

    setPending(true);
    try {
      const presignRes = await fetch("/api/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          area: "music",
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

      onChange({
        url: publicUrl,
        fileName: file.name,
        contentType: file.type,
        sizeBytes: file.size,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      {value?.url ? (
        <audio controls src={value.url} className="h-9 w-full">
          <track kind="captions" />
        </audio>
      ) : null}

      <div className="flex items-center gap-2">
        <label>
          <input
            type="file"
            accept={ACCEPT}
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
              {pending
                ? "Uploading…"
                : value
                  ? "Replace audio"
                  : "Upload audio"}
            </span>
          </Button>
        </label>
      </div>

      {error ? <p className="text-destructive text-xs">{error}</p> : null}
    </div>
  );
}
