import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForbiddenError, MfaRequiredError, UnauthorizedError } from "@/lib/errors";

const requireAdminWith = vi.fn();
const redirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT ${url}`);
});
const updateTag = vi.fn();

vi.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
vi.mock("next/cache", () => ({ updateTag: (tag: string) => updateTag(tag) }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => ({}) }));
vi.mock("./require-admin", () => ({ requireAdminWith: (...a: unknown[]) => requireAdminWith(...a) }));

const { requireAdminPage } = await import("./index");
const { adminAction } = await import("./admin-action.server");
const { isAdminAction } = await import("./admin-action");
const { z } = await import("zod");

describe("requireAdminPage (security)", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each([
    [new MfaRequiredError(), "REDIRECT /admin/login/verify"],
    [new UnauthorizedError(), "REDIRECT /admin/login"],
    [new ForbiddenError(), "REDIRECT /admin/login?error=forbidden"],
  ])("redirects %s", async (error, expected) => {
    requireAdminWith.mockRejectedValue(error);
    await expect(requireAdminPage()).rejects.toThrow(expected);
  });

  it("rethrows unexpected errors instead of hiding them", async () => {
    requireAdminWith.mockRejectedValue(new Error("db down"));
    await expect(requireAdminPage()).rejects.toThrow("db down");
    expect(redirect).not.toHaveBeenCalled();
  });

  it("returns the admin context", async () => {
    requireAdminWith.mockResolvedValue({ userId: "u", role: "owner" });
    await expect(requireAdminPage()).resolves.toMatchObject({ userId: "u" });
  });
});

describe("adminAction (server wiring)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("is marked as protected and refreshes its cache tags after a run", async () => {
    requireAdminWith.mockResolvedValue({ userId: "u", role: "owner" });
    const action = adminAction({
      schema: z.object({ id: z.string() }),
      run: async (input) => input.id,
      tags: (input) => ["projects", `project:${input.id}`],
    });
    expect(isAdminAction(action)).toBe(true);
    expect(await action({ id: "a" })).toEqual({ ok: true, data: "a" });
    expect(updateTag.mock.calls).toEqual([["projects"], ["project:a"]]);
  });

  it("refuses before running when the caller is not an admin", async () => {
    requireAdminWith.mockRejectedValue(new UnauthorizedError());
    const run = vi.fn();
    const action = adminAction({ schema: z.object({}), run });
    expect(await action({})).toMatchObject({ ok: false, code: "UNAUTHORIZED" });
    expect(run).not.toHaveBeenCalled();
    expect(updateTag).not.toHaveBeenCalled();
  });
});
