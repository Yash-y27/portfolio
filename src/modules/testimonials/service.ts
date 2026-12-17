import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findPublishedTestimonials } from "./repository";
import type { PublicTestimonial } from "./types";

export const TESTIMONIALS_TAG = "testimonials";

export async function listPublishedTestimonials(
  options: { limit?: number } = {},
): Promise<PublicTestimonial[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TESTIMONIALS_TAG);
  return findPublishedTestimonials(createPublicSupabase(), options);
}
