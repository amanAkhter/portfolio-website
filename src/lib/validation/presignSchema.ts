import { z } from "zod";

export const ALLOWED_MEDIA_AREAS = [
  "hero",
  "books",
  "movies",
  "fictional-influences",
  "music",
  "resume",
  "projects",
] as const;

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "audio/mpeg",
  "audio/mp4",
  "audio/x-m4a",
  "audio/wav",
  "audio/ogg",
  "audio/webm",
  "application/pdf",
] as const;

export const MAX_MEDIA_BYTES = 25 * 1024 * 1024; // 25MB

export const presignSchema = z.object({
  area: z.enum(ALLOWED_MEDIA_AREAS, {
    error: "Invalid upload area",
  }),
  filename: z
    .string()
    .trim()
    .min(1, "Filename is required")
    .max(180, "Filename is too long"),
  contentType: z.enum(ALLOWED_MEDIA_MIME_TYPES, {
    error: "Unsupported file type",
  }),
  contentLength: z
    .number()
    .int()
    .positive()
    .max(MAX_MEDIA_BYTES, "File exceeds 25MB upload limit")
    .optional(),
});

export type PresignValues = z.infer<typeof presignSchema>;
