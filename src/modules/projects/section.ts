import { defineSection } from "@/modules/sections/define-section";
import { ProjectsSection } from "./components/projects-section";
import { projectsConfigSchema, type ProjectsConfig } from "./schema";
import { listPublishedProjects } from "./service";
import type { PublicProject } from "./types";

export const projectsSection = defineSection<PublicProject[], ProjectsConfig>({
  key: "projects",
  configSchema: projectsConfigSchema,
  load: (config) => listPublishedProjects({ limit: config.limit, featuredOnly: config.featuredOnly }),
  Component: ProjectsSection,
  isEmpty: (projects) => projects.length === 0,
  showInNav: true,
  adminHref: "/admin/projects",
});
