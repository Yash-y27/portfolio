import { z } from "zod";

const ctaSchema = z.object({
  label: z.string().trim().min(1).max(40),
  href: z.string().trim().min(1).max(300),
});

/** site_sections.config for the hero section. Every field has a default, so {} is valid. */
export const heroConfigSchema = z.object({
  primaryCta: ctaSchema.default({ label: "View my work", href: "#projects" }),
  showResumeButton: z.boolean().default(true),
});

export type HeroConfig = z.infer<typeof heroConfigSchema>;
