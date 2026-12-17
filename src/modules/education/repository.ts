import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { PublicEducation } from "./types";

export async function findPublishedEducation(client: TypedSupabaseClient): Promise<PublicEducation[]> {
  const { data, error } = await client
    .from("education")
    .select(
      "id, institution, degree, field_of_study, location, start_date, end_date, is_current, grade, description, logo_path",
    )
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("start_date", { ascending: false });
  if (error) throw error;
  return data;
}
