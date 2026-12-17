import { z } from "zod";

const ctaSchema = z.object({
  label: z.string().trim().min(1).max(40),
  href: z.string().trim().min(1).max(300),
});

/** site_sections.config for the hero section. Every field has a default, so {} is valid. */
export const heroConfigSchema = z.object({
  /** Short facts shown beside the portrait, such as "5+ | Years building for the web". */
  highlights: z
    .array(z.object({ value: z.string().trim().min(1).max(12), label: z.string().trim().min(1).max(40) }))
    .max(3)
    .default([]),
  primaryCta: ctaSchema.default({ label: "View my work", href: "#projects" }),
  showResumeButton: z.boolean().default(true),
});

export type HeroConfig = z.infer<typeof heroConfigSchema>;
