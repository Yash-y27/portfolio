import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { GENERIC_ERROR, toActionError } from "./action-result";
import { ForbiddenError } from "./errors";

describe("toActionError", () => {
  it("maps Zod errors to field errors", () => {
    const schema = z.object({ name: z.string().min(2, "Too short") });
    const parsed = schema.safeParse({ name: "a" });
    const result = toActionError(parsed.error);
    expect(result).toEqual({
      ok: false,
      error: "Please fix the highlighted fields.",
      code: "VALIDATION",
      fieldErrors: { name: ["Too short"] },
    });
  });

  it("passes through safe AppError messages", () => {
    expect(toActionError(new ForbiddenError())).toMatchObject({ ok: false, code: "FORBIDDEN" });
  });

  it("hides unknown errors behind a generic message and logs them", () => {
    const log = vi.fn();
    const result = toActionError(new Error("duplicate key value violates constraint projects_pkey"), log);
    expect(result).toEqual({ ok: false, error: GENERIC_ERROR });
    expect(log).toHaveBeenCalledOnce();
  });
});
