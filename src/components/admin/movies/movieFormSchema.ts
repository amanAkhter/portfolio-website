import { z } from "zod";

export const movieFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  favorite: z.boolean(),
  notes: z.string().trim(),
  posterMedia: z.string(),
});

export type MovieFormValues = z.infer<typeof movieFormSchema>;
