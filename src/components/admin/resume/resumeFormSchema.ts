import { z } from "zod";

export const resumeFormSchema = z.object({
  fileUrl: z.string(),
  fileName: z.string(),
  isPublic: z.boolean(),
});

export type ResumeFormValues = z.infer<typeof resumeFormSchema>;
