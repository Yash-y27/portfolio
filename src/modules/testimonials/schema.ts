import { z } from "zod";

export const testimonialsConfigSchema = z.object({
  limit: z.number().int().min(1).max(12).default(6),
});
export type TestimonialsConfig = z.infer<typeof testimonialsConfigSchema>;
