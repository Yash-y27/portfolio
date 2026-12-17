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

/** Every section row, enabled or not, for the admin. */
export async function findAllSections(client: TypedSupabaseClient): Promise<SiteSectionRow[]> {
  const { data, error } = await client
    .from("site_sections")
    .select("*")
    .order("display_order", { ascending: true });
  if (error) throw error;
  return data;
}

export async function updateSectionRow(
  client: TypedSupabaseClient,
  id: string,
  values: Partial<Pick<SiteSectionRow, "display_name" | "heading" | "subheading" | "is_enabled" | "config">>,
): Promise<boolean> {
  const { data, error } = await client
    .from("site_sections")
    .update(values)
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

export async function insertSectionRow(
  client: TypedSupabaseClient,
  values: Pick<SiteSectionRow, "key" | "display_name" | "display_order" | "is_enabled">,
): Promise<void> {
  const { error } = await client.from("site_sections").insert(values);
  if (error) throw error;
}

export async function deleteSectionRow(client: TypedSupabaseClient, id: string): Promise<boolean> {
  const { data, error } = await client.from("site_sections").delete().eq("id", id).select("id").maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

/** Atomic reorder through the reorder_sections() database function (admin-only). */
export async function reorderSectionRows(client: TypedSupabaseClient, ids: string[]): Promise<void> {
  const { error } = await client.rpc("reorder_sections", { p_ids: ids });
  if (error) throw error;
}
