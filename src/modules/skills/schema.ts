import { z } from "zod";

export const skillsConfigSchema = z.object({
  showProficiency: z.boolean().default(false),
});
export type SkillsConfig = z.infer<typeof skillsConfigSchema>;
