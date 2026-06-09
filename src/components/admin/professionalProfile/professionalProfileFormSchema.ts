import { z } from "zod";

export const professionalProfileFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  headline: z.string().trim().min(1, "Headline is required"),
  positioning: z.string().trim(),
  shortIntro: z.string().trim(),
  primarySpecialization: z.array(z.string()),
  ecosystem: z.array(z.string()),
});

export type ProfessionalProfileFormValues = z.infer<
  typeof professionalProfileFormSchema
>;
