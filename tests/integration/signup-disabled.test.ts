import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { anonClient } from "../setup/supabase-test-clients";

describe("public registration (security)", () => {
  it("refuses sign-ups through the public API", async () => {
    const { data, error } = await anonClient().auth.signUp({
      email: `intruder-${randomUUID()}@example.test`,
      password: `pw-${randomUUID()}`,
    });
    expect(error).not.toBeNull();
    expect(data.user).toBeNull();
  });
});
