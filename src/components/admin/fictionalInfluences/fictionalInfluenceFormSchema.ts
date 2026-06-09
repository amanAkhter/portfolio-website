import { z } from "zod";

export const fictionalInfluenceFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  note: z.string().trim(),
  portraitMedia: z.string(),
});

export type FictionalInfluenceFormValues = z.infer<
  typeof fictionalInfluenceFormSchema
>;
