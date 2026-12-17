import { z } from "zod";

export const projectSlugSchema = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
  .max(120);

/** site_sections.config for the projects section. */
export const projectsConfigSchema = z.object({
  limit: z.number().int().min(1).max(24).default(6),
  featuredOnly: z.boolean().default(false),
});

export type ProjectsConfig = z.infer<typeof projectsConfigSchema>;
