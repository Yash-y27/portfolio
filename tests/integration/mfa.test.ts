import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { requireAdminWith } from "@/lib/auth/require-admin";
import { MfaRequiredError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { adminApiClient, anonClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";
import { totp } from "../setup/totp";

// Two-step sign-in, end to end against the local Supabase: the real Server
// Actions enroll an authenticator, then a password-only session must be refused
// by the app check and by the database (RLS and storage) until the code is given.

let current: TypedSupabaseClient;
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => current }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const security = await import("@/modules/security/actions");
const admin = await import("@/modules/admin/actions");

describe("totp test helper", () => {
  // RFC 6238 appendix B vectors (SHA-1), last 6 digits.
  it.each([
    [59, "287082"],
    [1111111109, "081804"],
    [1234567890, "005924"],
    [20000000000, "353130"],
  ])("matches the RFC vector at %i s", (seconds, code) => {
    expect(totp("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", seconds * 1000)).toBe(code);
  });
});

describe("two-step sign-in (security)", () => {
  let owner: TestUser;
  let factorId: string;
  let secret: string;

  const passwordOnlySession = async () => {
    const client = anonClient();
    const { error } = await client.auth.signInWithPassword({ email: owner.email, password: owner.password });
    expect(error).toBeNull();
    return client;
  };

  beforeAll(async () => {
    owner = await createTestUser({ admin: true });
  });
  afterAll(async () => {
    await owner?.remove();
  });

  it("enrolls an authenticator through the admin actions", async () => {
    current = owner.client;
    const started = await security.startMfaEnrollmentAction({});
    expect(started.ok).toBe(true);
    if (!started.ok) return;
    ({ factorId, secret } = started.data);
    expect(started.data.qrCode).toMatch(/^data:image\/svg\+xml/);

    // Until the first code is accepted, the account works as before.
    await expect(requireAdminWith(owner.client)).resolves.toMatchObject({ userId: owner.id });

    const wrong = await security.confirmMfaEnrollmentAction({ factorId, code: "000000" });
    expect(wrong).toMatchObject({ ok: false, code: "VALIDATION" });
    const confirmed = await security.confirmMfaEnrollmentAction({ factorId, code: totp(secret) });
    expect(confirmed).toEqual({ ok: true, data: undefined });

    // A second enrollment is refused while one is active.
    expect(await security.startMfaEnrollmentAction({})).toMatchObject({ ok: false, code: "VALIDATION" });
  });

  it("refuses a password-only session in the app and in the database", async () => {
    const client = await passwordOnlySession();
    await expect(requireAdminWith(client)).rejects.toBeInstanceOf(MfaRequiredError);

    current = client;
    const action = await admin.setResourceStatusAction({
      resource: "skills",
      id: randomUUID(),
      status: "draft",
    });
    expect(action).toMatchObject({ ok: false, code: "UNAUTHORIZED" });

    // RLS: no drafts, no messages, no writes.
    expect((await client.from("contact_messages").select("id")).data ?? []).toEqual([]);
    expect((await client.from("skills").select("id").eq("status", "draft")).data ?? []).toEqual([]);
    const write = await client
      .from("site_settings")
      .update({ site_title: "Hacked" })
      .not("id", "is", null)
      .select();
    expect(write.data ?? []).toEqual([]);
    const upload = await client.storage
      .from("media")
      .upload(`projects/${randomUUID()}.png`, Buffer.from("x"), { contentType: "image/png" });
    expect(upload.error).not.toBeNull();
  });

  it("accepts the session after the authenticator code", async () => {
    const client = await passwordOnlySession();
    const { error } = await client.auth.mfa.challengeAndVerify({ factorId, code: totp(secret) });
    expect(error).toBeNull();
    await expect(requireAdminWith(client)).resolves.toMatchObject({ userId: owner.id });
    // The owner's own drafts are visible again.
    const service = adminApiClient();
    const drafts = await service.from("skills").select("id").eq("status", "draft");
    expect(drafts.data!.length).toBeGreaterThan(0);
    expect((await client.from("skills").select("id").eq("status", "draft")).data).toHaveLength(
      drafts.data!.length,
    );
  });

  it("turns off only with a current code", async () => {
    const client = await passwordOnlySession();
    expect((await client.auth.mfa.challengeAndVerify({ factorId, code: totp(secret) })).error).toBeNull();
    current = client;
    expect(await security.disableMfaAction({ factorId, code: "000000" })).toMatchObject({
      ok: false,
      code: "VALIDATION",
    });
    expect(await security.disableMfaAction({ factorId, code: totp(secret) })).toEqual({
      ok: true,
      data: undefined,
    });

    // Back to password only.
    const after = await passwordOnlySession();
    await expect(requireAdminWith(after)).resolves.toMatchObject({ userId: owner.id });
  });
});
