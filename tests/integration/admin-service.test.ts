import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import type { AdminContext } from "@/lib/auth";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { deleteResource, moveResource, saveResource, setResourceStatus } from "@/modules/admin/service";
import { removeMessage, setMessageStatus } from "@/modules/messages/service";
import { addSection, removeSection, reorderSections, updateSection } from "@/modules/sections/admin-service";
import { adminApiClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";

const TOOLS = "10000000-0000-4000-8000-000000000003";
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

describe("admin service against the database", () => {
  let admin: TestUser;
  let visitor: TestUser;
  let ctx: AdminContext;
  let visitorCtx: AdminContext;

  beforeAll(async () => {
    admin = await createTestUser({ admin: true });
    visitor = await createTestUser();
    ctx = { supabase: admin.client, userId: admin.id, role: "owner" };
    // A forged context: the service trusts its caller, so the database must still refuse.
    visitorCtx = { supabase: visitor.client, userId: visitor.id, role: "owner" };
  });

  afterAll(async () => {
    await admin?.remove();
    await visitor?.remove();
  });

  const skillValues = (name: string) => ({
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    category_id: TOOLS,
    icon: "",
    proficiency: "4",
    status: "draft",
  });

  it("creates, updates, publishes, reorders and deletes a skill", async () => {
    const name = `Int ${randomUUID().slice(0, 8)}`;
    const { id } = await saveResource(ctx, "skills", null, skillValues(name));
    const service = adminApiClient();
    let row = (await service.from("skills").select("*").eq("id", id).single()).data!;
    expect(row).toMatchObject({ name, proficiency: 4, icon: null, status: "draft", published_at: null });

    await saveResource(ctx, "skills", id, { ...skillValues(name), proficiency: "" });
    row = (await service.from("skills").select("*").eq("id", id).single()).data!;
    expect(row.proficiency).toBeNull();

    await setResourceStatus(ctx, "skills", id, "published");
    row = (await service.from("skills").select("*").eq("id", id).single()).data!;
    expect(row.status).toBe("published");
    expect(row.published_at).not.toBeNull();

    // New items go last; moving up swaps with the item above.
    const order = async () =>
      ((await service.from("skills").select("id").order("display_order")).data ?? []).map((r) => r.id);
    const before = await order();
    expect(before.at(-1)).toBe(id);
    await moveResource(ctx, "skills", id, "up");
    const after = await order();
    expect(after.at(-2)).toBe(id);

    await deleteResource(ctx, "skills", id);
    expect((await service.from("skills").select("id").eq("id", id)).data).toEqual([]);
  });

  it("rejects invalid input with field errors before touching the database", async () => {
    const error = await saveResource(ctx, "skills", null, { ...skillValues("x"), slug: "Not A Slug" }).catch(
      (e) => e,
    );
    expect(error).toBeInstanceOf(z.ZodError);
    expect((error as z.ZodError).issues[0]?.path).toEqual(["slug"]);
  });

  it("maps a duplicate slug to a safe conflict error", async () => {
    await expect(
      saveResource(ctx, "skills", null, { ...skillValues("TypeScript"), slug: "typescript" }),
    ).rejects.toBeInstanceOf(ConflictError);
  });

  it("refuses to delete a category that still has skills", async () => {
    await expect(deleteResource(ctx, "skill-categories", TOOLS)).rejects.toBeInstanceOf(ConflictError);
  });

  it("replaces project skills atomically and in order", async () => {
    const service = adminApiClient();
    const skills = (await service.from("skills").select("id").limit(3)).data!.map((s) => s.id);
    const slug = `int-project-${randomUUID().slice(0, 8)}`;
    const values = {
      title: "Integration project",
      slug,
      summary: "A project made by the integration test.",
      description: "",
      cover_image_path: "",
      repo_url: "",
      live_url: "https://example.com",
      is_featured: false,
      start_date: "2024-01-01",
      end_date: "",
      skill_ids: [skills[2], skills[0]],
      status: "draft",
    };
    const { id } = await saveResource(ctx, "projects", null, values);
    const links = async () =>
      (
        (await service.from("project_skills").select("skill_id").eq("project_id", id).order("display_order"))
          .data ?? []
      ).map((r) => r.skill_id);
    expect(await links()).toEqual([skills[2], skills[0]]);
    await saveResource(ctx, "projects", id, { ...values, skill_ids: [skills[1]] });
    expect(await links()).toEqual([skills[1]]);
    await expect(
      saveResource(ctx, "projects", id, { ...values, end_date: "2023-01-01" }),
    ).rejects.toBeInstanceOf(z.ZodError);
    await deleteResource(ctx, "projects", id);
    expect(await links()).toEqual([]);
  });

  it("deletes a replaced file from storage after the new path is saved", async () => {
    const storage = admin.client.storage.from("media");
    const first = `testimonials/${randomUUID()}.png`;
    const second = `testimonials/${randomUUID()}.png`;
    for (const path of [first, second]) {
      const { error } = await storage.upload(path, TINY_PNG, { contentType: "image/png" });
      expect(error).toBeNull();
    }
    const values = {
      author_name: "Int Author",
      author_role: "",
      author_company: "",
      author_avatar_path: first,
      quote: "Integration quote.",
      rating: "5",
      status: "draft",
    };
    const { id } = await saveResource(ctx, "testimonials", null, values);
    const names = async () =>
      ((await storage.list("testimonials")).data ?? []).map((f) => `testimonials/${f.name}`);
    expect(await names()).toContain(first);

    await saveResource(ctx, "testimonials", id, { ...values, author_avatar_path: second });
    expect(await names()).not.toContain(first);
    expect(await names()).toContain(second);

    await deleteResource(ctx, "testimonials", id);
    expect(await names()).not.toContain(second);
  });

  it("refuses a disguised upload by its bytes and deletes it (security)", async () => {
    const storage = admin.client.storage.from("media");
    const fake = `testimonials/${randomUUID()}.png`;
    // The bucket trusts the declared type, so this upload succeeds...
    expect(
      (await storage.upload(fake, Buffer.from("<svg onload=alert(1)></svg>"), { contentType: "image/png" }))
        .error,
    ).toBeNull();
    const values = {
      author_name: "Disguised",
      author_role: "",
      author_company: "",
      author_avatar_path: fake,
      quote: "Q.",
      rating: "",
      status: "draft",
    };
    // ...but saving checks the real bytes, refuses it and removes the file.
    await expect(saveResource(ctx, "testimonials", null, values)).rejects.toBeInstanceOf(ValidationError);
    const names = ((await storage.list("testimonials")).data ?? []).map((f) => `testimonials/${f.name}`);
    expect(names).not.toContain(fake);
    expect(
      (await adminApiClient().from("testimonials").select("id").eq("author_name", "Disguised")).data,
    ).toEqual([]);

    // A well-formed path to a file that was never uploaded is refused too.
    await expect(
      saveResource(ctx, "testimonials", null, {
        ...values,
        author_avatar_path: `testimonials/${randomUUID()}.png`,
      }),
    ).rejects.toThrow(/not found/);
  });

  it("refuses storage paths outside the field's folder", async () => {
    await expect(
      saveResource(ctx, "testimonials", null, {
        author_name: "X",
        author_role: "",
        author_company: "",
        author_avatar_path: "projects/../avatars/x.png",
        quote: "Q.",
        rating: "",
        status: "draft",
      }),
    ).rejects.toBeInstanceOf(z.ZodError);
  });

  it("updates the singleton profile without creating a second row", async () => {
    const service = adminApiClient();
    const original = (await service.from("profiles").select("*").single()).data!;
    const values = {
      full_name: original.full_name,
      headline: "Integration Headline",
      tagline: original.tagline ?? "",
      bio: original.bio ?? "",
      location: original.location ?? "",
      public_email: original.public_email ?? "",
      availability_status: original.availability_status ?? "",
      avatar_path: "",
      resume_path: "",
    };
    await saveResource(ctx, "profile", null, values);
    const rows = (await service.from("profiles").select("headline")).data!;
    expect(rows).toEqual([{ headline: "Integration Headline" }]);
    await saveResource(ctx, "profile", null, { ...values, headline: original.headline });
  });

  describe("as a signed-in user who is not an admin (security)", () => {
    it("cannot create content", async () => {
      await expect(saveResource(visitorCtx, "skills", null, skillValues("Nope"))).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it("cannot change, publish or delete existing content", async () => {
      const sample = (
        await adminApiClient().from("skills").select("id, status").eq("slug", "typescript").single()
      ).data!;
      await expect(
        saveResource(visitorCtx, "skills", sample.id, skillValues("Hacked")),
      ).rejects.toBeInstanceOf(NotFoundError);
      await expect(setResourceStatus(visitorCtx, "skills", sample.id, "draft")).rejects.toBeInstanceOf(
        NotFoundError,
      );
      await expect(deleteResource(visitorCtx, "skills", sample.id)).rejects.toBeInstanceOf(NotFoundError);
      const still = (
        await adminApiClient().from("skills").select("name, status").eq("id", sample.id).single()
      ).data!;
      expect(still).toEqual({ name: "TypeScript", status: sample.status });
    });

    it("cannot reorder sections or read and change messages", async () => {
      const ids = (
        (await adminApiClient().from("site_sections").select("id").order("display_order")).data ?? []
      ).map((r) => r.id);
      await expect(reorderSections(visitorCtx, [...ids].reverse())).rejects.toBeInstanceOf(ForbiddenError);
      const message = (await adminApiClient().from("contact_messages").select("id").limit(1).maybeSingle())
        .data;
      if (message) {
        await expect(setMessageStatus(visitorCtx, message.id, "archived")).rejects.toBeInstanceOf(
          NotFoundError,
        );
        await expect(removeMessage(visitorCtx, message.id)).rejects.toBeInstanceOf(NotFoundError);
      }
    });
  });

  it("validates section settings against the section's own schema", async () => {
    const row = (
      await adminApiClient().from("site_sections").select("*").eq("key", "certifications").single()
    ).data!;
    const input = {
      id: row.id,
      display_name: row.display_name,
      heading: row.heading ?? "",
      subheading: row.subheading ?? "",
      is_enabled: row.is_enabled,
    };
    await expect(updateSection(ctx, { ...input, config: '{"limit": 500}' })).rejects.toThrow(
      /not valid for this section/,
    );
    await expect(updateSection(ctx, { ...input, config: "{oops" })).rejects.toThrow(/not valid JSON/);
    await updateSection(ctx, { ...input, config: '{"limit": 3}' });
    expect(
      (await adminApiClient().from("site_sections").select("config").eq("id", row.id).single()).data?.config,
    ).toEqual({
      limit: 3,
    });
    await updateSection(ctx, { ...input, config: "{}" });
  });

  it("removes and re-adds a section, keeping positions contiguous", async () => {
    const service = adminApiClient();
    const row = (await service.from("site_sections").select("*").eq("key", "testimonials").single()).data!;
    await removeSection(ctx, row.id);
    const orders = (
      (await service.from("site_sections").select("display_order").order("display_order")).data ?? []
    ).map((r) => r.display_order);
    expect(orders).toEqual(orders.map((_, i) => i));
    await addSection(ctx, "testimonials");
    await expect(addSection(ctx, "testimonials")).rejects.toBeInstanceOf(ConflictError);
    await expect(addSection(ctx, "not_a_section")).rejects.toBeInstanceOf(NotFoundError);
    const added = (await service.from("site_sections").select("*").eq("key", "testimonials").single()).data!;
    expect(added.is_enabled).toBe(false);
    // Restore the seed state: enabled, heading back, original position.
    await service
      .from("site_sections")
      .update({
        is_enabled: true,
        heading: row.heading,
        subheading: row.subheading,
        display_name: row.display_name,
      })
      .eq("id", added.id);
    const ids = (
      (await service.from("site_sections").select("id, key").order("display_order")).data ?? []
    ).filter((r) => r.key !== "testimonials");
    ids.splice(row.display_order, 0, { id: added.id, key: "testimonials" });
    await reorderSections(
      ctx,
      ids.map((r) => r.id),
    );
  });
});
