import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type * as ContactService from "@/modules/contact/service";

const submit = vi.fn();
vi.mock("@/modules/contact/service", async (importOriginal) => ({
  ...(await importOriginal<typeof ContactService>()),
  submitContactMessage: (...args: unknown[]) => submit(...args),
}));
vi.mock("@/lib/supabase/public", () => ({ createPublicSupabase: () => ({}) }));
vi.mock("@/lib/env.server", () => ({ serverEnv: () => ({ CONTACT_IP_SALT: "x".repeat(32) }) }));

const { POST } = await import("./route");
const { RateLimitedError } = await import("@/modules/contact/service");

const valid = { name: "Ada", email: "ada@example.com", message: "I would like to talk." };

function request(body: unknown, headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost:3000/api/contact", {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
    headers: { origin: "http://localhost:3000", "content-type": "application/json", ...headers },
  });
}

beforeEach(() => {
  submit.mockReset().mockResolvedValue({ status: "sent" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/contact", () => {
  it("accepts a valid message", async () => {
    const response = await POST(request(valid, { "x-forwarded-for": "203.0.113.7" }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    const [, , ipHash] = submit.mock.calls[0]!;
    expect(ipHash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("rejects cross-origin requests (security)", async () => {
    const response = await POST(request(valid, { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
    expect(submit).not.toHaveBeenCalled();
  });

  it("rejects requests without an origin header (security)", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify(valid),
      headers: { "content-type": "application/json" },
    });
    expect((await POST(req)).status).toBe(403);
  });

  it("rejects non-JSON and oversized bodies", async () => {
    expect((await POST(request(valid, { "content-type": "text/plain" }))).status).toBe(415);
    expect((await POST(request({ ...valid, message: "x".repeat(20_000) }))).status).toBe(413);
    expect((await POST(request("{not json"))).status).toBe(400);
  });

  it("returns field errors for invalid input", async () => {
    const response = await POST(request({ ...valid, email: "nope" }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.fieldErrors.email).toBeDefined();
    expect(submit).not.toHaveBeenCalled();
  });

  it("returns 429 when rate limited", async () => {
    submit.mockRejectedValue(new RateLimitedError());
    expect((await POST(request(valid))).status).toBe(429);
  });

  it("hides unexpected errors behind a generic message", async () => {
    submit.mockRejectedValue(new Error("password authentication failed for user postgres"));
    const response = await POST(request(valid));
    expect(response.status).toBe(500);
    expect(JSON.stringify(await response.json())).not.toContain("postgres");
  });
});
