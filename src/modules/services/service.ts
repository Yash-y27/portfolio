import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findPublishedServices } from "./repository";
import type { PublicService } from "./types";

export const SERVICES_TAG = "services";

export async function listPublishedServices(options: { limit?: number } = {}): Promise<PublicService[]> {
  "use cache";
  cacheLife("days");
  cacheTag(SERVICES_TAG);
  return findPublishedServices(createPublicSupabase(), options);
}
