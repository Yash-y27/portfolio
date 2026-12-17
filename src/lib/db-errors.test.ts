import { describe, expect, it } from "vitest";
import { mapDbError } from "./db-errors";
import { ConflictError, ForbiddenError, ValidationError } from "./errors";

describe("mapDbError", () => {
  it.each([
    ["23505", ConflictError],
    ["23503", ConflictError],
    ["23514", ValidationError],
    ["42501", ForbiddenError],
  ])("maps %s to a safe error", (code, type) => {
    expect(mapDbError({ code, message: "internal detail" })).toBeInstanceOf(type);
  });

  it("does not leak the database message", () => {
    const mapped = mapDbError({ code: "23505", message: 'duplicate key "skills_slug_key"' }) as Error;
    expect(mapped.message).not.toContain("skills_slug_key");
  });

  it("returns unknown errors unchanged", () => {
    const original = new Error("boom");
    expect(mapDbError(original)).toBe(original);
    expect(mapDbError({ code: "XX000" })).toEqual({ code: "XX000" });
  });
});
