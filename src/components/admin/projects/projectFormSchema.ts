import { z } from "zod";

export const projectFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  description: z.string().trim(),
  categories: z.array(z.string()),
  engineeringScope: z.array(z.string()),
  stack: z.array(z.string()),
  repo: z.string().trim(),
  live: z.string().trim(),
  media: z.array(z.string()),
  featured: z.boolean(),
});

export type ProjectFormValues = z.infer<typeof projectFormSchema>;
