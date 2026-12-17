import { defineSection } from "@/modules/sections/define-section";
import { EducationSection } from "./components/education-section";
import { educationConfigSchema, type EducationConfig } from "./schema";
import { listPublishedEducation } from "./service";
import type { PublicEducation } from "./types";

export const educationSection = defineSection<PublicEducation[], EducationConfig>({
  key: "education",
  configSchema: educationConfigSchema,
  load: () => listPublishedEducation(),
  Component: EducationSection,
  isEmpty: (items) => items.length === 0,
  showInNav: true,
  adminHref: "/admin/education",
});
