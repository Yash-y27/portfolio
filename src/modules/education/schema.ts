import { z } from "zod";

/** The education section has no options yet; {} is its only config. */
export const educationConfigSchema = z.object({});
export type EducationConfig = z.infer<typeof educationConfigSchema>;
