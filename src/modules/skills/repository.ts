import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { SkillGroup } from "./types";

/** Categories with their published skills nested. */
export async function findPublishedSkillGroups(client: TypedSupabaseClient): Promise<SkillGroup[]> {
  const { data, error } = await client
    .from("skill_categories")
    .select("id, name, slug, display_order, skills ( id, name, slug, icon, proficiency, display_order )")
    .eq("skills.status", "published")
    .returns<SkillGroup[]>();
  if (error) throw error;
  return data;
}
