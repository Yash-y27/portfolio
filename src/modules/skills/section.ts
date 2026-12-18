import { defineSection } from "@/modules/sections/define-section";
import { SkillsSection } from "./components/skills-section";
import { skillsConfigSchema, type SkillsConfig } from "./schema";
import { listPublishedSkillGroups } from "./service";
import type { SkillGroup } from "./types";

export const skillsSection = defineSection<SkillGroup[], SkillsConfig>({
  key: "skills",
  configSchema: skillsConfigSchema,
  load: () => listPublishedSkillGroups(),
  Component: SkillsSection,
  isEmpty: (groups) => groups.length === 0,
  showInNav: true,
  adminHref: "/admin/skills",
});
