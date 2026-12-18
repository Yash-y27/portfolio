"use client";

import { createBrowserClient } from "@supabase/ssr";
import { publicEnv } from "@/lib/env";
import type { Database, TypedSupabaseClient } from "./types";

/** Browser client for admin file uploads. It acts as the signed-in admin, so Storage policies apply. */
export function createBrowserSupabase(): TypedSupabaseClient {
  const env = publicEnv();
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
