import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { projectSlugSchema } from "./schema";
import { findPublishedProjectBySlug, findPublishedProjects, findPublishedProjectSlugs } from "./repository";
import type { PublicProject } from "./types";

export const PROJECTS_TAG = "projects";
/** Project cards show skill names, so skill edits must refresh them too. */
const SKILLS_TAG = "skills";

export async function listPublishedProjects(
  options: { limit?: number; featuredOnly?: boolean } = {},
): Promise<PublicProject[]> {
  "use cache";
  cacheLife("days");
  cacheTag(PROJECTS_TAG, SKILLS_TAG);
  return findPublishedProjects(createPublicSupabase(), options);
}

export async function getPublishedProject(slug: string): Promise<PublicProject | null> {
  "use cache";
  cacheLife("days");
  cacheTag(PROJECTS_TAG, SKILLS_TAG);
  if (!projectSlugSchema.safeParse(slug).success) return null;
  return findPublishedProjectBySlug(createPublicSupabase(), slug);
}

export async function listPublishedProjectSlugs(): Promise<string[]> {
  "use cache";
  cacheLife("days");
  cacheTag(PROJECTS_TAG);
  return findPublishedProjectSlugs(createPublicSupabase());
}
