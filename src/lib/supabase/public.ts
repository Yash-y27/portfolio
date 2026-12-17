import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import type { Database, TypedSupabaseClient } from "./types";

/**
 * Stateless anonymous client for public, published content. It reads no cookies,
 * so it can be used inside `use cache` functions; RLS limits it to published rows.
 */
export function createPublicSupabase(): TypedSupabaseClient {
  const env = publicEnv();
  return createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
