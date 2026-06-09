import { z } from "zod";

export const siteHeroFormSchema = z.object({
  professionalPortrait: z.string(),
  personalPortrait: z.string(),
  professionalAlt: z.string().trim(),
  personalAlt: z.string().trim(),
  taglines: z.array(z.string()),
});

export type SiteHeroFormValues = z.infer<typeof siteHeroFormSchema>;
