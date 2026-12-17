import "server-only";
import { requireAdmin, type AdminContext } from "@/lib/auth";
import { ValidationError } from "@/lib/errors";

export type MfaStatus = {
  enabled: boolean;
  factorId: string | null;
  createdAt: string | null;
};

export type MfaEnrollment = {
  factorId: string;
  /** SVG data URL with the QR code for authenticator apps. */
  qrCode: string;
  /** The same key as text, for apps that cannot scan. */
  secret: string;
};

const WRONG_CODE = "That code did not work. Check your authenticator app and try again.";

/** An unexpected Auth error: logged on the server, shown as a generic message. */
class MfaError extends Error {
  constructor(message = "Supabase Auth MFA request failed") {
    super(message);
  }
}

export async function getMfaStatus(): Promise<MfaStatus> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw new MfaError();
  const factor = data.totp[0];
  return { enabled: Boolean(factor), factorId: factor?.id ?? null, createdAt: factor?.created_at ?? null };
}

/**
 * Starts adding an authenticator app. Any half-finished (unverified) factor is
 * removed first, so the owner can always start again.
 */
export async function startEnrollment(ctx: AdminContext): Promise<MfaEnrollment> {
  const { data: list, error: listError } = await ctx.supabase.auth.mfa.listFactors();
  if (listError) throw new MfaError();
  if (list.totp.length > 0) throw new ValidationError("Two-step sign-in is already on.");
  for (const factor of list.all) {
    if (factor.factor_type === "totp" && factor.status === "unverified") {
      await ctx.supabase.auth.mfa.unenroll({ factorId: factor.id });
    }
  }

  const { data, error } = await ctx.supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "Authenticator app",
  });
  if (error || !data) throw new MfaError();
  return { factorId: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret };
}

/** Finishes adding the app: the first correct code turns two-step sign-in on. */
export async function confirmEnrollment(ctx: AdminContext, factorId: string, code: string): Promise<void> {
  const { error } = await ctx.supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) throw new ValidationError(WRONG_CODE);
}

/** Turns two-step sign-in off. Needs a current code, so a stolen open session alone cannot do it. */
export async function disableMfa(ctx: AdminContext, factorId: string, code: string): Promise<void> {
  const { error: verifyError } = await ctx.supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (verifyError) throw new ValidationError(WRONG_CODE);
  const { error } = await ctx.supabase.auth.mfa.unenroll({ factorId });
  if (error) throw new MfaError();
}
