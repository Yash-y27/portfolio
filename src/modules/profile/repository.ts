import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { Profile } from "./types";

export async function findProfile(client: TypedSupabaseClient): Promise<Profile | null> {
  const { data, error } = await client.from("profiles").select("*").eq("singleton", true).maybeSingle();
  if (error) throw error;
  return data;
}
