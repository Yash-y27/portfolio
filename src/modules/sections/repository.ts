import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { SiteSectionRow } from "./types";

/** Enabled sections in display order. RLS already hides disabled rows from the public. */
export async function findEnabledSections(client: TypedSupabaseClient): Promise<SiteSectionRow[]> {
  const { data, error } = await client
    .from("site_sections")
    .select("*")
    .eq("is_enabled", true)
    .order("display_order", { ascending: true });
  if (error) throw error;
  return data;
}
