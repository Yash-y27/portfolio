import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findEnabledSections } from "./repository";
import type { SiteSectionRow } from "./types";

export const SECTIONS_TAG = "sections";

export async function listEnabledSections(): Promise<SiteSectionRow[]> {
  "use cache";
  cacheLife("days");
  cacheTag(SECTIONS_TAG);
  return findEnabledSections(createPublicSupabase());
}
