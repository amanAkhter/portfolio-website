import { z } from "zod";

export const mindsetFormSchema = z.object({
  label: z.string().trim().min(1, "Label is required"),
  body: z.string().trim(),
});

export type MindsetFormValues = z.infer<typeof mindsetFormSchema>;
