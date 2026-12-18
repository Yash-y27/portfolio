import { certificationsResource } from "@/modules/certifications/admin/resource";
import { educationResource } from "@/modules/education/admin/resource";
import { experienceResource } from "@/modules/experience/admin/resource";
import { profileResource } from "@/modules/profile/admin/resource";
import { projectsResource } from "@/modules/projects/admin/resource";
import { servicesResource } from "@/modules/services/admin/resource";
import { settingsResource } from "@/modules/settings/admin/resource";
import { skillCategoriesResource, skillsResource } from "@/modules/skills/admin/resource";
import { testimonialsResource } from "@/modules/testimonials/admin/resource";
import type { ResourceDef } from "./types";

/** Every content type the admin can edit, in sidebar order. */
export const RESOURCES = [
  projectsResource,
  skillsResource,
  skillCategoriesResource,
  experienceResource,
  educationResource,
  certificationsResource,
  servicesResource,
  testimonialsResource,
  profileResource,
  settingsResource,
] as const satisfies readonly ResourceDef[];

export type ResourceKey = (typeof RESOURCES)[number]["key"];

const byKey = new Map<string, ResourceDef>(RESOURCES.map((r) => [r.key, r]));

export const RESOURCE_KEYS = RESOURCES.map((r) => r.key) as [ResourceKey, ...ResourceKey[]];

export function getResource(key: string): ResourceDef | undefined {
  return byKey.get(key);
}

export function listCollectionResources(): ResourceDef[] {
  return RESOURCES.filter((r) => !r.singleton);
}
