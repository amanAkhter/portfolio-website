import { z } from "zod";

export const educationFormSchema = z.object({
  institution: z.string().trim().min(1, "Institution is required"),
  degree: z.string().trim().min(1, "Degree is required"),
  field: z.string().trim(),
  periodStart: z.string().trim(),
  periodEnd: z.string().trim(),
  details: z.array(z.string()),
});

export type EducationFormValues = z.infer<typeof educationFormSchema>;
