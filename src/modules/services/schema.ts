import { z } from "zod";

export const servicesConfigSchema = z.object({
  limit: z.number().int().min(1).max(12).default(6),
});
export type ServicesConfig = z.infer<typeof servicesConfigSchema>;
