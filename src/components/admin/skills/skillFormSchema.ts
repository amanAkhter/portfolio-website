import { z } from "zod";

export const skillFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  tier: z.enum(["primary", "secondary", "emerging"]),
});

export type SkillFormValues = z.infer<typeof skillFormSchema>;
