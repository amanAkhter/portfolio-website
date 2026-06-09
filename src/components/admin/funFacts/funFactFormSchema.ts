import { z } from "zod";

export const funFactFormSchema = z.object({
  category: z.string().trim().min(1, "Category is required"),
  value: z.string().trim().min(1, "Value is required"),
  note: z.string().trim(),
});

export type FunFactFormValues = z.infer<typeof funFactFormSchema>;
