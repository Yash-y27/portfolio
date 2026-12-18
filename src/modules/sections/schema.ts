import { z } from "zod";

/** Mirrors the site_sections.key check constraint. */
export const sectionKeySchema = z
  .string()
  .regex(/^[a-z][a-z0-9_]{1,40}$/, "Use lowercase letters, digits and _");
