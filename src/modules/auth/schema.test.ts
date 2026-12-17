import { describe, expect, it } from "vitest";
import { loginSchema, safeAdminRedirect } from "./schema";

describe("loginSchema", () => {
  it("accepts an email and password", () => {
    expect(loginSchema.safeParse({ email: "me@example.com", password: "x" }).success).toBe(true);
  });
  it("rejects a bad email and an empty password", () => {
    const result = loginSchema.safeParse({ email: "nope", password: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((i) => i.path[0])).toEqual(["email", "password"]);
  });
});

describe("safeAdminRedirect (security)", () => {
  it.each([
    ["/admin/projects", "/admin/projects"],
    ["/admin", "/admin"],
    ["/admin/projects?status=draft", "/admin/projects?status=draft"],
  ])("keeps admin path %s", (input, expected) => {
    expect(safeAdminRedirect(input)).toBe(expected);
  });

  it.each([
    "https://evil.example",
    "//evil.example",
    "/admin//evil.example",
    "/admin\\evil",
    "/",
    "/projects/x",
    "/admin/login",
    "/administrator",
    undefined,
    42,
  ])("falls back to /admin for %s", (input) => {
    expect(safeAdminRedirect(input)).toBe("/admin");
  });
});
