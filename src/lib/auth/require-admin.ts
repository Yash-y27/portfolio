import { ForbiddenError, MfaRequiredError, UnauthorizedError } from "@/lib/errors";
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

  // The same database function backs is_admin() in every RLS policy, so the app and
  // the database agree on who is an admin, including the two-step sign-in rule.
  const { data: state, error: stateError } = await supabase.rpc("admin_session_state");
  if (stateError) throw new ForbiddenError();
  if (state === "mfa_required") throw new MfaRequiredError();
  if (state !== "ok") throw new ForbiddenError();
  return { supabase, userId, role: "owner" };
}
