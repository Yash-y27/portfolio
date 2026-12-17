import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { adminApiClient, anonClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";

// Calls the real Server Actions the way a crafted HTTP request would, with no
// session and with a signed-in account that is not an admin. Only the cookie
// lookup is replaced: the actions run their normal checks against the database.

let current: TypedSupabaseClient;
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => current }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));

const admin = await import("@/modules/admin/actions");
const sections = await import("@/modules/sections/actions");
const messages = await import("@/modules/messages/actions");

describe("direct Server Action calls (security)", () => {
  let visitor: TestUser;
  let skillId: string;
  let sectionIds: string[];
  let messageId: string;
  let snapshot: string;

  const state = async () => {
    const s = adminApiClient();
    const [skills, secs, msgs] = await Promise.all([
      s.from("skills").select("id, name, status, display_order").order("id"),
      s.from("site_sections").select("id, is_enabled, display_order, heading, config").order("id"),
      s.from("contact_messages").select("id, status").order("id"),
    ]);
    return JSON.stringify([skills.data, secs.data, msgs.data]);
  };

  beforeAll(async () => {
    visitor = await createTestUser();
    const s = adminApiClient();
    skillId = (await s.from("skills").select("id").eq("slug", "typescript").single()).data!.id;
    sectionIds = ((await s.from("site_sections").select("id").order("display_order")).data ?? []).map(
      (r) => r.id,
    );
    const inserted = await s
      .from("contact_messages")
      .insert({
        name: "Security test",
        email: "sec@example.com",
        message: "A message the attacker wants to read.",
        ip_hash: randomBytes(32).toString("hex"),
      })
      .select("id")
      .single();
    messageId = inserted.data!.id;
  });

  afterAll(async () => {
    await adminApiClient().from("contact_messages").delete().eq("id", messageId);
    await visitor?.remove();
  });

  beforeEach(async () => {
    snapshot = await state();
  });

  const calls = () => [
    () =>
      admin.saveResourceAction({
        resource: "skills",
        id: null,
        values: {
          name: "Evil",
          slug: `evil-${randomUUID().slice(0, 8)}`,
          category_id: randomUUID(),
          icon: "",
          proficiency: "",
          status: "published",
        },
      }),
    () => admin.saveResourceAction({ resource: "skills", id: skillId, values: { name: "Hacked" } }),
    () => admin.setResourceStatusAction({ resource: "skills", id: skillId, status: "draft" }),
    () => admin.moveResourceAction({ resource: "skills", id: skillId, direction: "down" }),
    () => admin.deleteResourceAction({ resource: "skills", id: skillId }),
    () => sections.reorderSectionsAction({ ids: [...sectionIds].reverse() }),
    () => sections.setSectionEnabledAction({ id: sectionIds[1]!, enabled: false }),
    () =>
      sections.updateSectionAction({
        id: sectionIds[1],
        display_name: "x",
        heading: "Hacked",
        subheading: "",
        is_enabled: true,
        config: "{}",
      }),
    () => sections.addSectionAction({ key: "hero" }),
    () => sections.removeSectionAction({ id: sectionIds[1]! }),
    () => messages.setMessageStatusAction({ id: messageId, status: "archived" }),
    () => messages.deleteMessageAction({ id: messageId }),
  ];

  it("refuses every admin action without a session, and changes nothing", async () => {
    current = anonClient();
    for (const call of calls()) {
      const result = await call();
      expect(result).toMatchObject({ ok: false, code: "UNAUTHORIZED" });
    }
    expect(await state()).toBe(snapshot);
  });

  it("refuses every admin action for a signed-in non-admin, and changes nothing", async () => {
    current = visitor.client;
    for (const call of calls()) {
      const result = await call();
      expect(result).toMatchObject({ ok: false, code: "FORBIDDEN" });
    }
    expect(await state()).toBe(snapshot);
  });

  it("does not let a non-admin read messages or drafts directly", async () => {
    const msgs = await visitor.client.from("contact_messages").select("id");
    expect(msgs.data ?? []).toEqual([]);
    const drafts = await visitor.client.from("projects").select("slug").eq("status", "draft");
    expect(drafts.data ?? []).toEqual([]);
    const anonDrafts = await anonClient().from("skills").select("slug").eq("status", "draft");
    expect(anonDrafts.data ?? []).toEqual([]);
  });
});

describe("storage uploads (security)", () => {
  let visitor: TestUser;
  let owner: TestUser;
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    "base64",
  );

  beforeAll(async () => {
    visitor = await createTestUser();
    owner = await createTestUser({ admin: true });
  });
  afterAll(async () => {
    await visitor?.remove();
    await owner?.remove();
  });

  it("refuses uploads from anonymous visitors and non-admins", async () => {
    for (const client of [anonClient(), visitor.client]) {
      const { error } = await client.storage
        .from("media")
        .upload(`projects/${randomUUID()}.png`, png, { contentType: "image/png" });
      expect(error).not.toBeNull();
    }
  });

  it("refuses deleting or overwriting files as a non-admin", async () => {
    const path = `projects/${randomUUID()}.png`;
    expect(
      (await owner.client.storage.from("media").upload(path, png, { contentType: "image/png" })).error,
    ).toBeNull();
    await visitor.client.storage.from("media").remove([path]);
    await anonClient().storage.from("media").remove([path]);
    const listed = await owner.client.storage.from("media").list("projects");
    expect(listed.data?.map((f) => `projects/${f.name}`)).toContain(path);
    const overwrite = await visitor.client.storage
      .from("media")
      .upload(path, png, { contentType: "image/png", upsert: true });
    expect(overwrite.error).not.toBeNull();
    await owner.client.storage.from("media").remove([path]);
  });

  it("refuses SVG, HTML and oversized files even for the admin", async () => {
    const media = owner.client.storage.from("media");
    const svg = await media.upload(`projects/${randomUUID()}.svg`, Buffer.from("<svg onload=alert(1)>"), {
      contentType: "image/svg+xml",
    });
    expect(svg.error).not.toBeNull();
    const html = await media.upload(`projects/${randomUUID()}.html`, Buffer.from("<script>"), {
      contentType: "text/html",
    });
    expect(html.error).not.toBeNull();
    const big = await media.upload(`projects/${randomUUID()}.png`, Buffer.alloc(5 * 1024 * 1024 + 1), {
      contentType: "image/png",
    });
    expect(big.error).not.toBeNull();
  });
});
