import { beforeEach, describe, expect, it, vi } from "vitest";

const mfa = { listFactors: vi.fn(), challengeAndVerify: vi.fn() };
const auth = { signInWithPassword: vi.fn(), signOut: vi.fn(), getClaims: vi.fn(), mfa };
const rpc = vi.fn();
const requireAdminWith = vi.fn();
const redirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT ${url}`);
});

vi.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => ({ auth, rpc }) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ "x-forwarded-for": "203.0.113.9" }) }));
vi.mock("@/lib/env.server", () => ({ serverEnv: () => ({ CONTACT_IP_SALT: "test-salt" }) }));
vi.mock("@/lib/auth/require-admin", () => ({
  requireAdminWith: (...args: unknown[]) => requireAdminWith(...args),
}));

const { signInAction, verifyMfaAction } = await import("./actions");
const { MfaRequiredError } = await import("@/lib/errors");

function form(values: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

describe("signInAction (security)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.signInWithPassword.mockResolvedValue({ error: null });
    requireAdminWith.mockResolvedValue({ userId: "u", role: "owner" });
    rpc.mockImplementation(async (name: string) => ({
      data: name === "login_allowed" ? true : null,
      error: null,
    }));
  });

  const calls = (name: string) => rpc.mock.calls.filter(([n]) => n === name);

  it("returns field errors without calling Supabase", async () => {
    const state = await signInAction({}, form({ email: "nope", password: "" }));
    expect(state.fieldErrors).toMatchObject({ email: expect.any(String), password: expect.any(String) });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("gives one generic message for a wrong password", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new Error("Invalid login credentials") });
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(state.error).toMatch(/Email or password is incorrect/);
    expect(calls("record_login_failure")).toHaveLength(1);
    // The IP is hashed before it reaches the database.
    expect(calls("record_login_failure")[0]![1]).toEqual({
      p_ip_hash: expect.stringMatching(/^[0-9a-f]{64}$/),
    });
  });

  it("blocks sign-in after too many failures without trying the password", async () => {
    rpc.mockImplementation(async (name: string) => ({
      data: name === "login_allowed" ? false : null,
      error: null,
    }));
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(state.error).toMatch(/Too many failed sign-in attempts/);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("fails closed when the limit cannot be checked", async () => {
    rpc.mockResolvedValue({ data: null, error: new Error("db down") });
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(state.error).toMatch(/Email or password is incorrect/);
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("signs a non-admin straight out again with the same generic message", async () => {
    requireAdminWith.mockRejectedValue(new Error("forbidden"));
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(auth.signOut).toHaveBeenCalled();
    expect(calls("record_login_failure")).toHaveLength(1);
    expect(state.error).toMatch(/Email or password is incorrect/);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("redirects an admin to a safe admin path only, clearing past failures", async () => {
    await expect(
      signInAction({}, form({ email: "a@b.co", password: "x", next: "/admin/skills" })),
    ).rejects.toThrow("REDIRECT /admin/skills");
    await expect(
      signInAction({}, form({ email: "a@b.co", password: "x", next: "https://evil.example" })),
    ).rejects.toThrow("REDIRECT /admin");
  });
});

describe("signInAction with two-step sign-in (security)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.signInWithPassword.mockResolvedValue({ error: null });
    rpc.mockResolvedValue({ data: true, error: null });
  });

  it("sends a correct password to the code page, keeping the session and a safe next", async () => {
    requireAdminWith.mockRejectedValue(new MfaRequiredError());
    await expect(
      signInAction({}, form({ email: "a@b.co", password: "x", next: "//evil.example" })),
    ).rejects.toThrow("REDIRECT /admin/login/verify?next=%2Fadmin");
    expect(auth.signOut).not.toHaveBeenCalled();
    expect(rpc.mock.calls.filter(([n]) => n === "clear_login_failures")).toHaveLength(0);
  });
});

describe("verifyMfaAction (security)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    auth.getClaims.mockResolvedValue({ data: { claims: { sub: "u" } } });
    mfa.listFactors.mockResolvedValue({ data: { totp: [{ id: "f1" }] } });
    mfa.challengeAndVerify.mockResolvedValue({ error: null });
    requireAdminWith.mockResolvedValue({ userId: "u", role: "owner" });
    rpc.mockImplementation(async (name: string) => ({
      data: name === "login_allowed" ? true : null,
      error: null,
    }));
  });

  const calls = (name: string) => rpc.mock.calls.filter(([n]) => n === name);

  it("rejects anything but six digits without calling Supabase", async () => {
    for (const code of ["", "12345", "1234567", "abcdef"]) {
      const state = await verifyMfaAction({}, form({ code }));
      expect(state.error).toMatch(/6-digit code/);
    }
    expect(mfa.challengeAndVerify).not.toHaveBeenCalled();
  });

  it("sends visitors without a password session back to the login page", async () => {
    auth.getClaims.mockResolvedValue({ data: null });
    await expect(verifyMfaAction({}, form({ code: "123456" }))).rejects.toThrow("REDIRECT /admin/login");
    expect(mfa.challengeAndVerify).not.toHaveBeenCalled();
  });

  it("counts a wrong code as a failed attempt", async () => {
    mfa.challengeAndVerify.mockResolvedValue({ error: new Error("Invalid TOTP code") });
    const state = await verifyMfaAction({}, form({ code: "123456" }));
    expect(state.error).toMatch(/That code did not work/);
    expect(calls("record_login_failure")).toHaveLength(1);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("stops checking codes after too many failures", async () => {
    rpc.mockImplementation(async (name: string) => ({
      data: name === "login_allowed" ? false : null,
      error: null,
    }));
    const state = await verifyMfaAction({}, form({ code: "123456" }));
    expect(state.error).toMatch(/Too many failed sign-in attempts/);
    expect(mfa.challengeAndVerify).not.toHaveBeenCalled();
  });

  it("verifies the code, clears failures and redirects to a safe admin path", async () => {
    await expect(verifyMfaAction({}, form({ code: " 123456 ", next: "/admin/projects" }))).rejects.toThrow(
      "REDIRECT /admin/projects",
    );
    expect(mfa.challengeAndVerify).toHaveBeenCalledWith({ factorId: "f1", code: "123456" });
    expect(calls("clear_login_failures")).toHaveLength(1);
  });

  it("signs out if the account is not an admin after all", async () => {
    requireAdminWith.mockRejectedValue(new Error("forbidden"));
    const state = await verifyMfaAction({}, form({ code: "123456" }));
    expect(state.error).toMatch(/Email or password is incorrect/);
    expect(auth.signOut).toHaveBeenCalled();
  });
});
