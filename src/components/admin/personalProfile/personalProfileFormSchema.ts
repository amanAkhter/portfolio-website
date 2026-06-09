import { z } from "zod";

export const personalProfileFormSchema = z.object({
  headline: z.string().trim().min(1, "Headline is required"),
  intro: z.string().trim(),
  oneLiners: z.array(z.string()),
});

export type PersonalProfileFormValues = z.infer<
  typeof personalProfileFormSchema
>;
