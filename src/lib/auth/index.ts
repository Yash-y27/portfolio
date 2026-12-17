import "server-only";
import { createServerSupabase } from "@/lib/supabase/server";
import { requireAdminWith, type AdminContext } from "./require-admin";

export type { AdminContext };

/** requireAdminWith() bound to the current request's cookies. */
export async function requireAdmin(): Promise<AdminContext> {
  return requireAdminWith(await createServerSupabase());
}
