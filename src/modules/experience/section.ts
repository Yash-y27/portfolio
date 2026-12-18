import { defineSection } from "@/modules/sections/define-section";
import { ExperienceSection } from "./components/experience-section";
import { experienceConfigSchema, type ExperienceConfig } from "./schema";
import { listPublishedExperience } from "./service";
import type { PublicExperience } from "./types";

export const experienceSection = defineSection<PublicExperience[], ExperienceConfig>({
  key: "experience",
  configSchema: experienceConfigSchema,
  load: (config) => listPublishedExperience({ limit: config.limit }),
  Component: ExperienceSection,
  isEmpty: (items) => items.length === 0,
  showInNav: true,
  adminHref: "/admin/experience",
});
