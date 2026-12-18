import { certificationsSection } from "@/modules/certifications/section";
import { contactSection } from "@/modules/contact/section";
import { educationSection } from "@/modules/education/section";
import { experienceSection } from "@/modules/experience/section";
import { heroSection } from "@/modules/profile/section";
import { projectsSection } from "@/modules/projects/section";
import { servicesSection } from "@/modules/services/section";
import { skillsSection } from "@/modules/skills/section";
import { testimonialsSection } from "@/modules/testimonials/section";
import type { SectionRegistry } from "./resolve";

/**
 * Every section type the homepage can render, by site_sections.key. Adding a section
 * type means adding one module with a section.ts and one line here; the homepage, the
 * header navigation and the admin Sections page pick it up from this map.
 */
export const sectionRegistry = {
  hero: heroSection,
  projects: projectsSection,
  experience: experienceSection,
  education: educationSection,
  skills: skillsSection,
  certifications: certificationsSection,
  services: servicesSection,
  testimonials: testimonialsSection,
  contact: contactSection,
} satisfies SectionRegistry;
