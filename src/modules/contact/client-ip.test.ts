import { describe, expect, it } from "vitest";
import { getClientIp, hashIp } from "./client-ip";

describe("getClientIp", () => {
  it("uses the first x-forwarded-for address", () => {
    expect(getClientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });
  it("falls back to x-real-ip, then to unknown", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.2" }))).toBe("198.51.100.2");
    expect(getClientIp(new Headers())).toBe("unknown");
  });
});

describe("hashIp", () => {
  it("returns a 64-character hex digest that depends on the salt", () => {
    const a = hashIp("203.0.113.7", "salt-one");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(a).not.toBe(hashIp("203.0.113.7", "salt-two"));
    expect(a).not.toContain("203.0.113.7");
  });
});
