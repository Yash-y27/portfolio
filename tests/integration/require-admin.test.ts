import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { requireAdminWith } from "@/lib/auth/require-admin";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";
import { anonClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";

describe("requireAdminWith (security)", () => {
  let admin: TestUser;
  let visitor: TestUser;

  beforeAll(async () => {
    admin = await createTestUser({ admin: true });
    visitor = await createTestUser();
  });

  afterAll(async () => {
    await admin?.remove();
    await visitor?.remove();
  });

  it("accepts a signed-in admin", async () => {
    const ctx = await requireAdminWith(admin.client);
    expect(ctx.userId).toBe(admin.id);
    expect(ctx.role).toBe("owner");
  });

  it("rejects an anonymous caller as unauthorized", async () => {
    await expect(requireAdminWith(anonClient())).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("rejects a signed-in user who is not an admin as forbidden", async () => {
    await expect(requireAdminWith(visitor.client)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("rejects a session that has been signed out", async () => {
    const temp = await createTestUser({ admin: true });
    await temp.client.auth.signOut();
    await expect(requireAdminWith(temp.client)).rejects.toBeInstanceOf(UnauthorizedError);
    await temp.remove();
  });
});
