import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { PublicTestimonial } from "./types";

export async function findPublishedTestimonials(
  client: TypedSupabaseClient,
  options: { limit?: number } = {},
): Promise<PublicTestimonial[]> {
  let query = client
    .from("testimonials")
    .select("id, author_name, author_role, author_company, author_avatar_path, quote, rating")
    .eq("status", "published")
    .order("display_order", { ascending: true });
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
