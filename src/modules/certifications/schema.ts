import { z } from "zod";

export const certificationsConfigSchema = z.object({
  limit: z.number().int().min(1).max(24).default(9),
});
export type CertificationsConfig = z.infer<typeof certificationsConfigSchema>;
