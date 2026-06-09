import { z } from "zod";

export const experienceFormSchema = z.object({
  company: z.string().trim().min(1, "Company is required"),
  role: z.string().trim().min(1, "Role is required"),
  summary: z.string().trim(),
  periodStart: z.string().trim(),
  periodEnd: z.string().trim(),
  responsibilities: z.array(z.string()),
  stack: z.array(z.string()),
});

export type ExperienceFormValues = z.infer<typeof experienceFormSchema>;
