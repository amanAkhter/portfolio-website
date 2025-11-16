import { z } from "zod";

export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Enter a valid email address"),
  message: z.string().trim().min(10, "Message is a little short").max(4000),
  website: z.string().max(200).optional(),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
