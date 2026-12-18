import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The client factories pass the public URL and publishable key, never the secret
// key, and wire cookies so the session stays in HTTP-only cookies.

type CookieAdapter = {
  getAll: () => unknown;
  setAll: (cookies: { name: string; value: string; options?: object }[], headers?: object) => void;
};

const createServerClient = vi.fn((_url: string, _key: string, options: { cookies: CookieAdapter }) => ({
  options,
}));
const createBrowserClient = vi.fn((url: string, key: string) => ({ url, key }));
const createClient = vi.fn((url: string, key: string, options: object) => ({ url, key, options }));
const cookieStore = { getAll: vi.fn(() => [{ name: "sb", value: "1" }]), set: vi.fn() };

vi.mock("@supabase/ssr", () => ({ createServerClient, createBrowserClient }));
vi.mock("@supabase/supabase-js", () => ({ createClient }));
vi.mock("next/headers", () => ({ cookies: async () => cookieStore }));

const ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_abcdefghijklmnopqrstuvwxyz",
  NEXT_PUBLIC_SITE_URL: "https://example.com",
};

beforeEach(() => {
  vi.clearAllMocks();
  for (const [k, v] of Object.entries(ENV)) vi.stubEnv(k, v);
});

describe("Supabase client factories (security)", () => {
  it("server client uses the publishable key and the request cookies", async () => {
    const { createServerSupabase } = await import("./server");
    await createServerSupabase();
    const [url, key, options] = createServerClient.mock.calls[0]!;
    expect(url).toBe(ENV.NEXT_PUBLIC_SUPABASE_URL);
    expect(key).toBe(ENV.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    expect(options.cookies.getAll()).toEqual([{ name: "sb", value: "1" }]);
    options.cookies.setAll([{ name: "sb", value: "2", options: { httpOnly: true } }]);
    expect(cookieStore.set).toHaveBeenCalledWith("sb", "2", { httpOnly: true });
  });

  it("server client ignores cookie writes where cookies are read-only", async () => {
    cookieStore.set.mockImplementationOnce(() => {
      throw new Error("Cookies can only be modified in a Server Action or Route Handler");
    });
    const { createServerSupabase } = await import("./server");
    await createServerSupabase();
    const options = createServerClient.mock.calls[0]![2];
    expect(() => options.cookies.setAll([{ name: "sb", value: "3" }])).not.toThrow();
  });

  it("public client keeps no session", async () => {
    const { createPublicSupabase } = await import("./public");
    createPublicSupabase();
    const [, key, options] = createClient.mock.calls[0]!;
    expect(key).toBe(ENV.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    expect(options).toMatchObject({ auth: { persistSession: false, autoRefreshToken: false } });
  });

  it("browser client uses the publishable key", async () => {
    const { createBrowserSupabase } = await import("./browser");
    createBrowserSupabase();
    expect(createBrowserClient).toHaveBeenCalledWith(
      ENV.NEXT_PUBLIC_SUPABASE_URL,
      ENV.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    );
  });
});

describe("updateSession (proxy)", () => {
  const request = (path: string) => new NextRequest(new URL(path, "https://example.com"));

  function signedIn(sub: string | null) {
    createServerClient.mockImplementationOnce((_u, _k, options) => ({
      options,
      auth: { getClaims: async () => ({ data: sub ? { claims: { sub } } : null }) },
    }));
  }

  it("redirects signed-out visitors from admin pages to the login, keeping the path", async () => {
    const { updateSession } = await import("./proxy");
    signedIn(null);
    const response = await updateSession(request("/admin/projects?x=1"));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://example.com/admin/login?next=%2Fadmin%2Fprojects");
  });

  it("lets signed-out visitors open the login page", async () => {
    const { updateSession } = await import("./proxy");
    signedIn(null);
    const response = await updateSession(request("/admin/login"));
    expect(response.headers.get("location")).toBeNull();
  });

  it("lets a session through and forwards refreshed cookies", async () => {
    const { updateSession } = await import("./proxy");
    createServerClient.mockImplementationOnce((_u, _k, options) => ({
      options,
      auth: {
        getClaims: async () => {
          options.cookies.setAll([{ name: "sb-token", value: "fresh", options: { httpOnly: true } }], {
            "Cache-Control": "private, no-store",
          });
          return { data: { claims: { sub: "u" } } };
        },
      },
    }));
    const response = await updateSession(request("/admin"));
    expect(response.headers.get("location")).toBeNull();
    expect(response.cookies.get("sb-token")?.value).toBe("fresh");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });
});
