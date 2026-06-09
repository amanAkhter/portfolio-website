import { z } from "zod";

export const siteModeSwitchFormSchema = z.object({
  professionalLabel: z.string().trim().min(1, "Label is required"),
  personalLabel: z.string().trim().min(1, "Label is required"),
});

export type SiteModeSwitchFormValues = z.infer<typeof siteModeSwitchFormSchema>;
