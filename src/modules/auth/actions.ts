"use server";

import { redirect } from "next/navigation";
import { requireAdminWith } from "@/lib/auth/require-admin";
import { createServerSupabase } from "@/lib/supabase/server";
import { loginSchema, safeAdminRedirect } from "./schema";

export type LoginState = { error?: string; fieldErrors?: Partial<Record<"email" | "password", string>> };

// One message for every sign-in failure, so the form never reveals which accounts exist.
const INVALID = "Email or password is incorrect, or this account has no admin access.";

/**
 * Signs in with email and password. There is no sign-up: the owner account is
 * created with scripts/create-admin.mjs, and Supabase sign-ups are disabled.
 * Supabase Auth applies its own per-IP rate limit to sign-in attempts.
 */
export async function signInAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    const fieldErrors: LoginState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" || key === "password") fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: INVALID };

  // A valid login is not enough: the account must also be in admin_profiles.
  try {
    await requireAdminWith(supabase);
  } catch {
    await supabase.auth.signOut();
    return { error: INVALID };
  }

  redirect(safeAdminRedirect(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
