import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findPublishedExperience } from "./repository";
import type { PublicExperience } from "./types";

export const EXPERIENCE_TAG = "experience";

export async function listPublishedExperience(options: { limit?: number } = {}): Promise<PublicExperience[]> {
  "use cache";
  cacheLife("days");
  cacheTag(EXPERIENCE_TAG);
  return findPublishedExperience(createPublicSupabase(), options);
}
