import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { publicEnv } from "@/lib/env";
import type { Database, TypedSupabaseClient } from "./types";

/**
 * Request-bound client for Server Components, Server Actions and Route Handlers.
 * It acts as the signed-in user (or as anonymous), so RLS always applies.
 * Create a new one per request; never share it between requests.
 */
export async function createServerSupabase(): Promise<TypedSupabaseClient> {
  const env = publicEnv();
  const cookieStore = await cookies();
  // The Auth client reads the clock (session expiry). io() tells Next.js this is
  // request-time work, so prefetch prerenders stop here instead of logging errors.
  await io();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Called from a Server Component, where cookies are read-only.
            // The proxy refreshes the session cookie on every request instead.
          }
        },
      },
    },
  );
}
