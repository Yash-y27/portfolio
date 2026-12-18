import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { PublicExperience } from "./types";

export async function findPublishedExperience(
  client: TypedSupabaseClient,
  options: { limit?: number } = {},
): Promise<PublicExperience[]> {
  let query = client
    .from("experience")
    .select(
      "id, company, role, employment_type, location, start_date, end_date, is_current, description, logo_path",
    )
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("start_date", { ascending: false });
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
