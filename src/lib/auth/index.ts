import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { ForbiddenError, MfaRequiredError, UnauthorizedError } from "@/lib/errors";
import { createServerSupabase } from "@/lib/supabase/server";
import { requireAdminWith, type AdminContext } from "./require-admin";

export type { AdminContext };

/**
 * requireAdminWith() bound to the current request's cookies. Memoized per request
 * with React cache(), so a page, its layout and its data loaders share one check.
 */
export const requireAdmin = cache(async (): Promise<AdminContext> => {
  return requireAdminWith(await createServerSupabase());
});

/** For admin pages: sends signed-out or non-admin visitors to the login page. */
export async function requireAdminPage(): Promise<AdminContext> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof MfaRequiredError) redirect("/admin/login/verify");
    if (error instanceof UnauthorizedError) redirect("/admin/login");
    if (error instanceof ForbiddenError) redirect("/admin/login?error=forbidden");
    throw error;
  }
}
