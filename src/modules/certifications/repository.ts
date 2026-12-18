import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { PublicCertification } from "./types";

export async function findPublishedCertifications(
  client: TypedSupabaseClient,
  options: { limit?: number } = {},
): Promise<PublicCertification[]> {
  let query = client
    .from("certifications")
    .select(
      "id, name, issuer, issue_date, expiry_date, credential_id, credential_url, image_path, document_path",
    )
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("issue_date", { ascending: false });
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}
