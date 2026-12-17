import { createHash, randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { adminApiClient, anonClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";

// The same policies are tested in SQL (supabase/tests); these check them through the real API.
describe("RLS through the Supabase API (security)", () => {
  let admin: TestUser;
  let visitor: TestUser;
  const slug = `it-skill-${randomBytes(4).toString("hex")}`;

  beforeAll(async () => {
    admin = await createTestUser({ admin: true });
    visitor = await createTestUser();
  });

  afterAll(async () => {
    await adminApiClient().from("skills").delete().eq("slug", slug);
    await admin?.remove();
    await visitor?.remove();
  });

  it("anon reads published projects only", async () => {
    const { data, error } = await anonClient().from("projects").select("slug, status");
    expect(error).toBeNull();
    expect(data?.length).toBeGreaterThan(0);
    expect(data?.every((p) => p.status === "published")).toBe(true);
  });

  it("anon cannot insert content", async () => {
    const { error } = await anonClient()
      .from("skills")
      .insert({ category_id: "10000000-0000-4000-8000-000000000001", name: "Hack", slug: "hack" });
    expect(error?.code).toBe("42501");
  });

  it("a non-admin cannot read contact messages or write settings", async () => {
    const messages = await visitor.client.from("contact_messages").select("id");
    expect(messages.data).toEqual([]);
    const update = await visitor.client
      .from("site_settings")
      .update({ site_title: "Hacked" })
      .eq("singleton", true)
      .select();
    expect(update.data).toEqual([]);
  });

  it("an admin creates a draft skill that anon cannot see, then publishes it", async () => {
    const insert = await admin.client
      .from("skills")
      .insert({ category_id: "10000000-0000-4000-8000-000000000001", name: "Integration", slug })
      .select("id")
      .single();
    expect(insert.error).toBeNull();

    const hidden = await anonClient().from("skills").select("id").eq("slug", slug);
    expect(hidden.data).toEqual([]);

    const publish = await admin.client
      .from("skills")
      .update({ status: "published", published_at: new Date().toISOString() })
      .eq("slug", slug)
      .select("status")
      .single();
    expect(publish.data?.status).toBe("published");

    const visible = await anonClient().from("skills").select("id").eq("slug", slug);
    expect(visible.data).toHaveLength(1);
  });

  it("anon submits a contact message through the function, not the table", async () => {
    const ipHash = createHash("sha256").update(randomBytes(16)).digest("hex");
    const { data, error } = await anonClient().rpc("submit_contact_message", {
      p_name: "Integration Test",
      p_email: "it@example.com",
      p_subject: "Hello",
      p_message: "This is an integration test message.",
      p_ip_hash: ipHash,
    });
    expect(error).toBeNull();
    expect(typeof data).toBe("string");
    await adminApiClient().from("contact_messages").delete().eq("id", data!);
  });
});
