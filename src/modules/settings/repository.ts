import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { SiteSettingsRow } from "./types";

export async function findSiteSettings(client: TypedSupabaseClient): Promise<SiteSettingsRow | null> {
  const { data, error } = await client.from("site_settings").select("*").eq("singleton", true).maybeSingle();
  if (error) throw error;
  return data;
}
