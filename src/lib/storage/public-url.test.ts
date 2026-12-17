import { beforeAll, describe, expect, it } from "vitest";

beforeAll(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_abcdefghijklmnopqrstuvwxyz";
  process.env.NEXT_PUBLIC_SITE_URL = "https://example.com";
});

describe("publicFileUrl", () => {
  it("builds a public object URL and encodes each path segment", async () => {
    const { publicFileUrl } = await import("./public-url");
    expect(publicFileUrl("media", "projects/my cover.png")).toBe(
      "https://example.supabase.co/storage/v1/object/public/media/projects/my%20cover.png",
    );
  });

  it("returns null for empty or traversal paths", async () => {
    const { publicFileUrl } = await import("./public-url");
    expect(publicFileUrl("media", null)).toBeNull();
    expect(publicFileUrl("media", "")).toBeNull();
    expect(publicFileUrl("documents", "../secret.pdf")).toBeNull();
  });
});
