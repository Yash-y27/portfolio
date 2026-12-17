import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";

export type AdminContext = {
  supabase: TypedSupabaseClient;
  userId: string;
  role: "owner";
};

/**
 * Verifies the caller is a signed-in admin. Call it at the start of every admin
 * page, Server Action and protected Route Handler; never rely on the proxy.
 *
 * getClaims() verifies the JWT (signature and expiry), unlike getSession(),
 * which only decodes the cookie.
 */
export async function requireAdminWith(supabase: TypedSupabaseClient): Promise<AdminContext> {
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) throw new UnauthorizedError();

  const { data: admin, error: lookupError } = await supabase
    .from("admin_profiles")
    .select("id, role")
    .eq("id", userId)
    .maybeSingle();

  if (lookupError || !admin) throw new ForbiddenError();
  return { supabase, userId: admin.id, role: admin.role };
}
