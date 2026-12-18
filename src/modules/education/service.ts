import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findPublishedEducation } from "./repository";
import type { PublicEducation } from "./types";

export const EDUCATION_TAG = "education";

export async function listPublishedEducation(): Promise<PublicEducation[]> {
  "use cache";
  cacheLife("days");
  cacheTag(EDUCATION_TAG);
  return findPublishedEducation(createPublicSupabase());
}
