import { z } from "zod";

export const resumeRequestSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  reason: z.string().trim().min(5, "Tell me a little about why").max(1000),
  website: z.string().max(200).optional(),
});

export type ResumeRequestValues = z.infer<typeof resumeRequestSchema>;
