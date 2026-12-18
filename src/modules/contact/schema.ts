import { z } from "zod";

/** Mirrors the contact_messages constraints and submit_contact_message() checks. */
export const contactFormSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120, "Please use at most 120 characters"),
  email: z.email("Please enter a valid email address").trim().max(254),
  subject: z.string().trim().max(200, "Please use at most 200 characters").optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters")
    .max(5000, "Please use at most 5000 characters"),
  /** Honeypot. Hidden from people; bots tend to fill it. */
  website: z.string().max(500).optional(),
});

export type ContactFormInput = z.input<typeof contactFormSchema>;
export type ContactFormValues = z.output<typeof contactFormSchema>;

export const contactConfigSchema = z.object({
  showEmail: z.boolean().default(true),
});
export type ContactConfig = z.infer<typeof contactConfigSchema>;
