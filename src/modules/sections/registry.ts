import { certificationsSection } from "@/modules/certifications/section";
import { contactSection } from "@/modules/contact/section";
import { educationSection } from "@/modules/education/section";
import { heroSection } from "@/modules/profile/section";
import { projectsSection } from "@/modules/projects/section";
import { skillsSection } from "@/modules/skills/section";
import type { SectionRegistry } from "./resolve";

/**
 * Every section type the homepage can render, by site_sections.key. Adding a section
 * type means adding one module with a section.ts and one line here; the homepage, the
 * header navigation and the admin Sections page pick it up from this map.
 */
export const sectionRegistry = {
  hero: heroSection,
  projects: projectsSection,
  education: educationSection,
  skills: skillsSection,
  certifications: certificationsSection,
  contact: contactSection,
} satisfies SectionRegistry;
