import { describe, expect, it, vi } from "vitest";
import { parsePublicEnv } from "./env";
import { parseServerEnv } from "./env.server";

const validPublic = {
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_abcdefghijklmnopqrstuvwxyz",
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
};

describe("parsePublicEnv", () => {
  it("accepts a complete configuration", () => {
    expect(parsePublicEnv(validPublic)).toEqual(validPublic);
  });

  it("names every missing variable without printing values", () => {
    expect(() => parsePublicEnv({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toThrowError(
      /NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/,
    );
  });

  it("rejects a malformed URL", () => {
    expect(() => parsePublicEnv({ ...validPublic, NEXT_PUBLIC_SUPABASE_URL: "not a url" })).toThrowError(
      /NEXT_PUBLIC_SUPABASE_URL/,
    );
  });
});

describe("parseServerEnv", () => {
  it("requires a salt of at least 32 characters", () => {
    expect(() => parseServerEnv({ CONTACT_IP_SALT: "short" })).toThrowError(/CONTACT_IP_SALT/);
    expect(parseServerEnv({ CONTACT_IP_SALT: "x".repeat(32) }).CONTACT_IP_SALT).toHaveLength(32);
  });

  it("does not echo secret values in the error", () => {
    try {
      parseServerEnv({ CONTACT_IP_SALT: "super-secret" });
    } catch (error) {
      expect(String(error)).not.toContain("super-secret");
    }
  });
});

describe("env readers", () => {
  it("read and cache the process environment", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", validPublic.NEXT_PUBLIC_SUPABASE_URL);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", validPublic.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", validPublic.NEXT_PUBLIC_SITE_URL);
    vi.stubEnv("CONTACT_IP_SALT", "s".repeat(32));
    vi.resetModules();
    const { publicEnv } = await import("./env");
    const { serverEnv } = await import("./env.server");
    expect(publicEnv()).toEqual(validPublic);
    expect(serverEnv()).toEqual({ CONTACT_IP_SALT: "s".repeat(32) });
    vi.stubEnv("CONTACT_IP_SALT", "changed");
    expect(serverEnv().CONTACT_IP_SALT).toBe("s".repeat(32));
    vi.unstubAllEnvs();
  });
});
