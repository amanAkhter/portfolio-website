import { z } from "zod";

export const contactSettingsFormSchema = z.object({
  email: z.string().trim(),
  github: z.string().trim(),
  linkedin: z.string().trim(),
  portfolioUrl: z.string().trim(),
  resendToAddress: z.string().trim(),
  needsReview: z.boolean(),
});

export type ContactSettingsFormValues = z.infer<
  typeof contactSettingsFormSchema
>;
