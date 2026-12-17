import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { PublicService } from "./types";

export async function findPublishedServices(
  client: TypedSupabaseClient,
  options: { limit?: number } = {},
): Promise<PublicService[]> {
  let query = client
    .from("services")
    .select("id, title, slug, description, icon")
    .eq("status", "published")
    .order("display_order", { ascending: true });
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
