import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { UnauthorizedError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { createAdminAction } from "./admin-action";
import type { AdminContext } from "./require-admin";

const ctx: AdminContext = { supabase: {} as TypedSupabaseClient, userId: "owner", role: "owner" };
const schema = z.object({ name: z.string().min(1) });

function setup(authorize: () => Promise<AdminContext>) {
  const run = vi.fn(async (input: { name: string }) => ({ saved: input.name }));
  const revalidate = vi.fn();
  const action = createAdminAction(
    { authorize, revalidate, log: vi.fn() },
    { schema, tags: ["skills"], run },
  );
  return { action, run, revalidate };
}

describe("createAdminAction", () => {
  it("authorizes, validates, runs and revalidates in that order", async () => {
    const { action, run, revalidate } = setup(async () => ctx);
    await expect(action({ name: "React" })).resolves.toEqual({ ok: true, data: { saved: "React" } });
    expect(run).toHaveBeenCalledWith({ name: "React" }, ctx);
    expect(revalidate).toHaveBeenCalledWith(["skills"]);
  });

  it("refuses unauthenticated callers before looking at the input", async () => {
    const { action, run, revalidate } = setup(async () => {
      throw new UnauthorizedError();
    });
    const result = await action({ name: "" });
    expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED" });
    expect(run).not.toHaveBeenCalled();
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("returns field errors for invalid input and does not run", async () => {
    const { action, run } = setup(async () => ctx);
    const result = await action({ name: "" });
    expect(result).toMatchObject({ ok: false, code: "VALIDATION" });
    expect(run).not.toHaveBeenCalled();
  });

  it("does not revalidate when the operation fails", async () => {
    const revalidate = vi.fn();
    const action = createAdminAction(
      { authorize: async () => ctx, revalidate, log: vi.fn() },
      { schema, tags: ["skills"], run: async () => Promise.reject(new Error("db down")) },
    );
    await expect(action({ name: "x" })).resolves.toMatchObject({ ok: false });
    expect(revalidate).not.toHaveBeenCalled();
  });

  it("can compute tags from the input", async () => {
    const revalidate = vi.fn();
    const action = createAdminAction(
      { authorize: async () => ctx, revalidate, log: vi.fn() },
      { schema, tags: (input) => [`item:${input.name}`], run: async () => "done" },
    );
    await action({ name: "React" });
    expect(revalidate).toHaveBeenCalledWith(["item:React"]);
  });
});
