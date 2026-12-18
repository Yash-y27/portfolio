import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findProfile } from "./repository";
import type { Profile } from "./types";

export const PROFILE_TAG = "profile";

export async function getPublicProfile(): Promise<Profile | null> {
  "use cache";
  cacheLife("days");
  cacheTag(PROFILE_TAG);
  return findProfile(createPublicSupabase());
}
