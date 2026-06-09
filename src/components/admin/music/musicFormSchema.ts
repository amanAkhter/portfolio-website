import { z } from "zod";

export const musicFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  artist: z.string().trim(),
  section: z.enum(["personal", "professional"]),
  favorite: z.boolean(),
  spotify: z.string().trim(),
  youtube: z.string().trim(),
  appleMusic: z.string().trim(),
  audio: z
    .object({
      url: z.string(),
      fileName: z.string(),
      contentType: z.string(),
      sizeBytes: z.number(),
    })
    .optional(),
});

export type MusicFormValues = z.infer<typeof musicFormSchema>;
