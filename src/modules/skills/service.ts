import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { normalizeSkillGroups } from "./group";
import { findPublishedSkillGroups } from "./repository";
import type { SkillGroup } from "./types";

export const SKILLS_TAG = "skills";

export async function listPublishedSkillGroups(): Promise<SkillGroup[]> {
  "use cache";
  cacheLife("days");
  cacheTag(SKILLS_TAG);
  return normalizeSkillGroups(await findPublishedSkillGroups(createPublicSupabase()));
}
