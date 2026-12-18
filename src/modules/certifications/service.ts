import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findPublishedCertifications } from "./repository";
import type { PublicCertification } from "./types";

export const CERTIFICATIONS_TAG = "certifications";

export async function listPublishedCertifications(
  options: { limit?: number } = {},
): Promise<PublicCertification[]> {
  "use cache";
  cacheLife("days");
  cacheTag(CERTIFICATIONS_TAG);
  return findPublishedCertifications(createPublicSupabase(), options);
}
