import { z } from "zod";
import { AppError } from "./errors";

export type FieldErrors = Record<string, string[]>;

export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; error: string; code?: AppError["code"]; fieldErrors?: FieldErrors };

export const GENERIC_ERROR = "Something went wrong. Please try again.";

export function ok<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function fail(
  error: string,
  extra?: { code?: AppError["code"]; fieldErrors?: FieldErrors },
): ActionResult<never> {
  return { ok: false, error, ...extra };
}

/** Turns any thrown value into a safe result. Unknown errors never leak details. */
export function toActionError(
  error: unknown,
  log: (e: unknown) => void = console.error,
): ActionResult<never> {
  if (error instanceof z.ZodError) {
    const fieldErrors: FieldErrors = {};
    for (const issue of error.issues) {
      const key = issue.path.join(".") || "_form";
      (fieldErrors[key] ??= []).push(issue.message);
    }
    return fail("Please fix the highlighted fields.", { code: "VALIDATION", fieldErrors });
  }
  if (error instanceof AppError) {
    return fail(error.message, { code: error.code });
  }
  log(error);
  return fail(GENERIC_ERROR);
}
