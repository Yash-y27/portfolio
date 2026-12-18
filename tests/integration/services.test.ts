import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NotFoundError, UnauthorizedError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import { adminApiClient, anonClient, createTestUser, type TestUser } from "../setup/supabase-test-clients";

// The service layer against the local database: public services must return
// published content only, and admin reads must go through the admin check.

let current: TypedSupabaseClient;
vi.mock("@/lib/supabase/server", () => ({ createServerSupabase: async () => current }));
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn(), updateTag: vi.fn() }));

const profile = await import("@/modules/profile/service");
const projects = await import("@/modules/projects/service");
const skills = await import("@/modules/skills/service");
const education = await import("@/modules/education/service");
const experience = await import("@/modules/experience/service");
const certifications = await import("@/modules/certifications/service");
const services = await import("@/modules/services/service");
const testimonials = await import("@/modules/testimonials/service");
const sections = await import("@/modules/sections/service");
const settings = await import("@/modules/settings/service");
const adminService = await import("@/modules/admin/service");
const messages = await import("@/modules/messages/service");
const security = await import("@/modules/security/service");
const skillActions = await import("@/modules/skills/actions");

/** Seeded drafts use these words; none may reach a public service. */
const DRAFT_MARKERS =
  /Draft project|draft-project|Docker|Draft certificate|Draft Company|Draft service|Draft Person/;

describe("public services return published content only (security)", () => {
  it("lists only published rows", async () => {
    const results = await Promise.all([
      profile.getPublicProfile(),
      projects.listPublishedProjects(),
      projects.listPublishedProjects({ featuredOnly: true, limit: 1 }),
      projects.listPublishedProjectSlugs(),
      skills.listPublishedSkillGroups(),
      education.listPublishedEducation(),
      experience.listPublishedExperience(),
      certifications.listPublishedCertifications(),
      services.listPublishedServices(),
      testimonials.listPublishedTestimonials(),
    ]);
    for (const result of results) expect(JSON.stringify(result)).not.toMatch(DRAFT_MARKERS);
    expect(results[0]).not.toBeNull();
    expect(results[1].length).toBeGreaterThan(0);
    expect(results[2].length).toBeLessThanOrEqual(1);
    expect(results[3]).toContain("sample-project");
  });

  it("finds a published project by slug, never a draft or a malformed slug", async () => {
    expect(await projects.getPublishedProject("sample-project")).toMatchObject({ slug: "sample-project" });
    expect(await projects.getPublishedProject("draft-project")).toBeNull();
    expect(await projects.getPublishedProject("../etc/passwd")).toBeNull();
    expect(await projects.getPublishedProject("a".repeat(500))).toBeNull();
  });

  it("returns enabled sections and clean site settings", async () => {
    const enabled = await sections.listEnabledSections();
    expect(enabled.length).toBeGreaterThan(0);
    expect(enabled.every((s) => s.is_enabled)).toBe(true);

    const site = await settings.getSiteSettings();
    expect(site.site_title).not.toBe("");
    for (const link of site.social_links) expect(link.url).toMatch(/^https:\/\//);
    expect(await settings.getCopyrightYear()).toBe(new Date().getUTCFullYear());
  });
});

describe("admin read services", () => {
  let owner: TestUser;
  let visitor: TestUser;
  let messageId: string;

  beforeAll(async () => {
    owner = await createTestUser({ admin: true });
    visitor = await createTestUser();
    const inserted = await adminApiClient()
      .from("contact_messages")
      .insert({
        name: "Service test",
        email: "service@example.com",
        message: `Searchable ${randomUUID()}`,
        ip_hash: randomBytes(32).toString("hex"),
      })
      .select("id")
      .single();
    messageId = inserted.data!.id;
  });

  afterAll(async () => {
    await adminApiClient().from("contact_messages").delete().eq("id", messageId);
    await owner?.remove();
    await visitor?.remove();
  });

  it("refuses every admin read without a session (security)", async () => {
    current = anonClient();
    const reads = [
      () => adminService.listResource("skills", {}),
      () => adminService.getEditor("skills", null),
      () => adminService.getOverviewStats(),
      () => messages.listInbox({}),
      () => messages.getMessage(messageId),
      () => messages.countUnreadMessages(),
      () => messages.listRecentMessages(),
      () => security.getMfaStatus(),
    ];
    for (const read of reads) await expect(read()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("lists, filters, searches and pages a resource", async () => {
    current = owner.client;
    const all = await adminService.listResource("skills", { page: 0 });
    expect(all.page).toBe(1);
    expect(all.total).toBeGreaterThan(1);

    const drafts = await adminService.listResource("skills", { status: "draft" });
    expect(drafts.rows.every((r) => r.status === "draft")).toBe(true);
    expect(drafts.total).toBeGreaterThan(0);

    const ignored = await adminService.listResource("skills", { status: "hacked" });
    expect(ignored.total).toBe(all.total);

    const search = await adminService.listResource("skills", { q: "Docker" });
    expect(search.rows.map((r) => r.name)).toContain("Docker");

    await expect(adminService.listResource("no-such-thing", {})).rejects.toBeInstanceOf(NotFoundError);
  });

  it("loads editors with their options and current values", async () => {
    current = owner.client;
    const blank = await adminService.getEditor("skills", null);
    expect(blank.values).toBeNull();
    expect(blank.options.category_id?.length).toBeGreaterThan(0);

    const project = await adminService.getEditor("projects", "30000000-0000-4000-8000-000000000001");
    expect(project.values).toMatchObject({ slug: "sample-project" });
    expect(Array.isArray(project.values?.skill_ids)).toBe(true);

    const single = await adminService.getEditor("profile", null);
    expect(single.id).not.toBeNull();

    await expect(adminService.getEditor("skills", randomUUID())).rejects.toBeInstanceOf(NotFoundError);
  });

  it("counts content for the overview", async () => {
    current = owner.client;
    const stats = await adminService.getOverviewStats();
    const skillStat = stats.find((s) => s.key === "skills");
    expect(skillStat?.total).toBeGreaterThan(0);
    expect(skillStat?.drafts).toBeGreaterThan(0);
  });

  it("reads the inbox", async () => {
    current = owner.client;
    const inbox = await messages.listInbox({ status: "new", q: "Service test" });
    expect(inbox.rows.map((m) => m.id)).toContain(messageId);
    expect(await messages.countUnreadMessages()).toBeGreaterThan(0);
    expect((await messages.listRecentMessages()).length).toBeGreaterThan(0);
    expect(await messages.getMessage(messageId)).toMatchObject({ name: "Service test" });
    await expect(messages.getMessage(randomUUID())).rejects.toBeInstanceOf(NotFoundError);
    expect(messages.parseMessageStatus("archived")).toBe("archived");
    expect(messages.parseMessageStatus("deleted")).toBeUndefined();
  });

  it("reports two-step sign-in as off for a new owner", async () => {
    current = owner.client;
    expect(await security.getMfaStatus()).toEqual({ enabled: false, factorId: null, createdAt: null });
  });
});

describe("adding a skill from the project form", () => {
  let owner: TestUser;
  let visitor: TestUser;
  const created: string[] = [];
  let hadOther = false;

  beforeAll(async () => {
    owner = await createTestUser({ admin: true });
    visitor = await createTestUser();
    hadOther = Boolean(
      (await adminApiClient().from("skill_categories").select("id").eq("slug", "other").maybeSingle()).data,
    );
  });

  afterAll(async () => {
    const service = adminApiClient();
    if (created.length) await service.from("skills").delete().in("id", created);
    if (!hadOther) await service.from("skill_categories").delete().eq("slug", "other");
    await owner?.remove();
    await visitor?.remove();
  });

  it("creates a published skill under Other, and reuses it for the same name", async () => {
    current = owner.client;
    const name = `Java ${randomUUID().slice(0, 6)}`;
    const first = await skillActions.quickAddSkillAction({ name: `  ${name} ` });
    expect(first).toMatchObject({ ok: true, data: { label: name } });
    if (!first.ok) return;
    created.push(first.data.value);

    const row = (
      await adminApiClient()
        .from("skills")
        .select("status, published_at, slug, skill_categories(slug)")
        .eq("id", first.data.value)
        .single()
    ).data!;
    expect(row).toMatchObject({ status: "published", skill_categories: { slug: "other" } });
    expect(row.published_at).not.toBeNull();

    const again = await skillActions.quickAddSkillAction({ name: name.toUpperCase() });
    expect(again).toMatchObject({ ok: true, data: { value: first.data.value } });

    // It now shows on the public site's skill list.
    const groups = await skills.listPublishedSkillGroups();
    expect(JSON.stringify(groups)).toContain(name);
  });

  it("gives symbol names their own slugs", async () => {
    current = owner.client;
    const result = await skillActions.quickAddSkillAction({ name: `.NET ${randomUUID().slice(0, 4)}` });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    created.push(result.data.value);
    const row = (await adminApiClient().from("skills").select("slug").eq("id", result.data.value).single())
      .data!;
    expect(row.slug).toMatch(/^dot-net-/);
  });

  it("refuses visitors and empty names (security)", async () => {
    current = anonClient();
    expect(await skillActions.quickAddSkillAction({ name: "Evil" })).toMatchObject({
      ok: false,
      code: "UNAUTHORIZED",
    });
    current = visitor.client;
    expect(await skillActions.quickAddSkillAction({ name: "Evil" })).toMatchObject({
      ok: false,
      code: "FORBIDDEN",
    });
    current = owner.client;
    expect(await skillActions.quickAddSkillAction({ name: "   " })).toMatchObject({
      ok: false,
      code: "VALIDATION",
    });
    expect((await adminApiClient().from("skills").select("id").eq("name", "Evil")).data ?? []).toEqual([]);
  });
});
