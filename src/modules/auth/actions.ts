"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdminWith } from "@/lib/auth/require-admin";
import { MfaRequiredError } from "@/lib/errors";
import { serverEnv } from "@/lib/env.server";
import { createServerSupabase } from "@/lib/supabase/server";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { getClientIp, hashIp } from "@/modules/contact/client-ip";
import { loginSchema, safeAdminRedirect } from "./schema";

export type LoginState = { error?: string; fieldErrors?: Partial<Record<"email" | "password", string>> };

// One message for every sign-in failure, so the form never reveals which accounts exist.
const INVALID = "Email or password is incorrect, or this account has no admin access.";
const TOO_MANY = "Too many failed sign-in attempts. Please wait 15 minutes and try again.";

async function visitorHash(): Promise<string> {
  return hashIp(getClientIp(await headers()), serverEnv().CONTACT_IP_SALT);
}

async function recordFailure(supabase: TypedSupabaseClient, ipHash: string): Promise<void> {
  const { error } = await supabase.rpc("record_login_failure", { p_ip_hash: ipHash });
  if (error) console.error("Could not record a failed sign-in", error);
}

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
  const ipHash = await visitorHash();
  // Fails closed: if the limit cannot be checked, nobody signs in.
  const { data: allowed, error: limitError } = await supabase.rpc("login_allowed", { p_ip_hash: ipHash });
  if (limitError || allowed !== true) return { error: limitError ? INVALID : TOO_MANY };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    await recordFailure(supabase, ipHash);
    return { error: INVALID };
  }

  // A valid login is not enough: the account must also be in admin_profiles.
  try {
    await requireAdminWith(supabase);
  } catch (error) {
    if (error instanceof MfaRequiredError) {
      // Right password; the second step happens on the next page.
      const next = safeAdminRedirect(formData.get("next"));
      redirect(`/admin/login/verify?next=${encodeURIComponent(next)}`);
    }
    await supabase.auth.signOut();
    await recordFailure(supabase, ipHash);
    return { error: INVALID };
  }
  await supabase.rpc("clear_login_failures", { p_ip_hash: ipHash });

  redirect(safeAdminRedirect(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  const supabase = await createServerSupabase();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

const codeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Enter the 6-digit code from your authenticator app.");
const WRONG_CODE = "That code did not work. Check your authenticator app and try again.";

export type VerifyState = { error?: string };

/**
 * Second sign-in step: checks the authenticator code for the signed-in account
 * and upgrades the session (aal2). Counts wrong codes like failed passwords.
 */
export async function verifyMfaAction(_prev: VerifyState, formData: FormData): Promise<VerifyState> {
  const code = codeSchema.safeParse(formData.get("code"));
  if (!code.success) return { error: code.error.issues[0]?.message };

  const supabase = await createServerSupabase();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) redirect("/admin/login");

  const ipHash = await visitorHash();
  const { data: allowed, error: limitError } = await supabase.rpc("login_allowed", { p_ip_hash: ipHash });
  if (limitError || allowed !== true) return { error: limitError ? WRONG_CODE : TOO_MANY };

  const { data: factors } = await supabase.auth.mfa.listFactors();
  const factor = factors?.totp?.[0];
  if (!factor) redirect("/admin");

  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code: code.data });
  if (error) {
    await recordFailure(supabase, ipHash);
    return { error: WRONG_CODE };
  }

  try {
    await requireAdminWith(supabase);
  } catch {
    await supabase.auth.signOut();
    return { error: INVALID };
  }
  await supabase.rpc("clear_login_failures", { p_ip_hash: ipHash });
  redirect(safeAdminRedirect(formData.get("next")));
}
