import { z } from "zod";

export const beyondCodeFormSchema = z.object({
  topic: z.string().trim().min(1, "Topic is required"),
  body: z.string().trim(),
});

export type BeyondCodeFormValues = z.infer<typeof beyondCodeFormSchema>;
