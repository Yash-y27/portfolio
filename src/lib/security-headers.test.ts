import { describe, expect, it } from "vitest";
import { adminHeaders, contentSecurityPolicy, securityHeaders } from "./security-headers";

const prod = { isDev: false, supabaseUrl: "https://abc.supabase.co" };

function directives(csp: string): Map<string, string> {
  return new Map(
    csp.split(";").map((part) => {
      const [name, ...values] = part.trim().split(/\s+/);
      return [name!, values.join(" ")];
    }),
  );
}

describe("security headers (security)", () => {
  it("blocks framing, plugins, foreign forms and base-URL tricks", () => {
    const csp = directives(contentSecurityPolicy(prod));
    expect(csp.get("frame-ancestors")).toBe("'none'");
    expect(csp.get("frame-src")).toBe("'none'");
    expect(csp.get("object-src")).toBe("'none'");
    expect(csp.get("form-action")).toBe("'self'");
    expect(csp.get("base-uri")).toBe("'self'");
    expect(csp.get("default-src")).toBe("'self'");
  });

  it("allows only the site and its Supabase project as sources", () => {
    const csp = directives(contentSecurityPolicy(prod));
    expect(csp.get("img-src")).toBe("'self' data: blob: https://abc.supabase.co");
    expect(csp.get("connect-src")).toBe("'self' https://abc.supabase.co");
    expect(csp.get("script-src")).toBe("'self' 'unsafe-inline'");
    expect(contentSecurityPolicy(prod)).not.toMatch(/\*|https:(?!\/\/abc)/);
  });

  it("uses only the origin of the Supabase URL", () => {
    const csp = contentSecurityPolicy({ isDev: false, supabaseUrl: "https://abc.supabase.co/some/path" });
    expect(directives(csp).get("connect-src")).toBe("'self' https://abc.supabase.co");
  });

  it("allows eval only in development", () => {
    expect(contentSecurityPolicy(prod)).not.toContain("unsafe-eval");
    expect(contentSecurityPolicy({ ...prod, isDev: true })).toContain("'unsafe-eval'");
  });

  it("upgrades insecure requests only in production with an HTTPS backend", () => {
    expect(directives(contentSecurityPolicy(prod)).has("upgrade-insecure-requests")).toBe(true);
    expect(contentSecurityPolicy({ ...prod, isDev: true })).not.toContain("upgrade-insecure-requests");
    expect(contentSecurityPolicy({ isDev: false, supabaseUrl: "http://127.0.0.1:54321" })).not.toContain(
      "upgrade-insecure-requests",
    );
  });

  it("works without a Supabase URL", () => {
    const csp = directives(contentSecurityPolicy({ isDev: false, supabaseUrl: "" }));
    expect(csp.get("connect-src")).toBe("'self'");
  });

  it("sends the standard hardening headers", () => {
    const headers = Object.fromEntries(securityHeaders(prod).map((h) => [h.key, h.value]));
    expect(headers).toMatchObject({
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Resource-Policy": "same-origin",
    });
    expect(headers["Strict-Transport-Security"]).toMatch(/max-age=\d{8}/);
    expect(headers["Permissions-Policy"]).toContain("camera=()");
  });

  it("keeps the admin area out of search engines", () => {
    const headers = Object.fromEntries(adminHeaders.map((h) => [h.key, h.value]));
    expect(headers["X-Robots-Tag"]).toContain("noindex");
  });
});
