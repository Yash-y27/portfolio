import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { RateLimitedError, submitContactMessage } from "./service";

const input = {
  name: "Ada",
  email: "ada@example.com",
  subject: "",
  message: "I would like to talk.",
  website: "",
};
const hash = "a".repeat(64);

function clientReturning(error: { message: string } | null) {
  const rpc = vi.fn().mockResolvedValue({ data: error ? null : "id", error });
  return { client: { rpc } as unknown as TypedSupabaseClient, rpc };
}

describe("submitContactMessage", () => {
  it("stores the message through the database function", async () => {
    const { client, rpc } = clientReturning(null);
    await expect(submitContactMessage(client, input, hash)).resolves.toEqual({ status: "sent" });
    expect(rpc).toHaveBeenCalledWith("submit_contact_message", expect.objectContaining({ p_ip_hash: hash }));
  });

  it("silently ignores honeypot submissions", async () => {
    const { client, rpc } = clientReturning(null);
    await expect(submitContactMessage(client, { ...input, website: "spam.example" }, hash)).resolves.toEqual({
      status: "ignored",
    });
    expect(rpc).not.toHaveBeenCalled();
  });

  it("maps the database rate limit to a friendly error", async () => {
    const { client } = clientReturning({ message: "rate_limited" });
    await expect(submitContactMessage(client, input, hash)).rejects.toBeInstanceOf(RateLimitedError);
  });

  it("maps database validation failures to a validation error", async () => {
    const { client } = clientReturning({ message: "invalid_input" });
    await expect(submitContactMessage(client, input, hash)).rejects.toMatchObject({ code: "VALIDATION" });
  });

  it("rethrows unknown database errors for generic handling", async () => {
    const { client } = clientReturning({ message: "connection refused" });
    const error = await submitContactMessage(client, input, hash).catch((e: unknown) => e);
    expect(error).not.toBeInstanceOf(AppError);
  });
});
