import { z } from "zod";

export const siteMetaFormSchema = z.object({
  siteTitle: z.string().trim().min(1, "Site title is required"),
  description: z.string().trim(),
  github: z.string().trim(),
  linkedin: z.string().trim(),
  email: z.string().trim(),
  portfolioUrl: z.string().trim(),
  needsReview: z.boolean(),
});

export type SiteMetaFormValues = z.infer<typeof siteMetaFormSchema>;
