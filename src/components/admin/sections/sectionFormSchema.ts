import { z } from "zod";

export const sectionFormSchema = z.object({
  key: z.string().trim().min(1, "Key is required"),
  area: z.enum(["professional", "personal"]),
  label: z.string().trim().min(1, "Label is required"),
});

export type SectionFormValues = z.infer<typeof sectionFormSchema>;
