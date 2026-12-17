import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = { signInWithPassword: vi.fn(), signOut: vi.fn() };
const requireAdminWith = vi.fn();
const redirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT ${url}`);
});

vi.mock("next/navigation", () => ({ redirect: (url: string) => redirect(url) }));
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => ({ auth }) }));
vi.mock("@/lib/auth/require-admin", () => ({
  requireAdminWith: (...args: unknown[]) => requireAdminWith(...args),
}));

const { signInAction } = await import("./actions");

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
  });

  it("returns field errors without calling Supabase", async () => {
    const state = await signInAction({}, form({ email: "nope", password: "" }));
    expect(state.fieldErrors).toMatchObject({ email: expect.any(String), password: expect.any(String) });
    expect(auth.signInWithPassword).not.toHaveBeenCalled();
  });

  it("gives one generic message for a wrong password", async () => {
    auth.signInWithPassword.mockResolvedValue({ error: new Error("Invalid login credentials") });
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(state.error).toMatch(/Email or password is incorrect/);
  });

  it("signs a non-admin straight out again with the same generic message", async () => {
    requireAdminWith.mockRejectedValue(new Error("forbidden"));
    const state = await signInAction({}, form({ email: "a@b.co", password: "x" }));
    expect(auth.signOut).toHaveBeenCalled();
    expect(state.error).toMatch(/Email or password is incorrect/);
    expect(redirect).not.toHaveBeenCalled();
  });

  it("redirects an admin to a safe admin path only", async () => {
    await expect(
      signInAction({}, form({ email: "a@b.co", password: "x", next: "/admin/skills" })),
    ).rejects.toThrow("REDIRECT /admin/skills");
    await expect(
      signInAction({}, form({ email: "a@b.co", password: "x", next: "https://evil.example" })),
    ).rejects.toThrow("REDIRECT /admin");
  });
});
