import { z } from "zod";

export const bookFormSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  author: z.string().trim(),
  status: z.enum(["reading", "finished", "wishlist"]),
  favorite: z.boolean(),
  rating: z.number().min(0).max(5).nullable(),
  notes: z.string().trim(),
  coverMedia: z.string(),
});

export type BookFormValues = z.infer<typeof bookFormSchema>;
