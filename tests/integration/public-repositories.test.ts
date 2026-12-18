import { createHash, randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { findPublishedCertifications } from "@/modules/certifications/repository";
import { submitContactMessage, RateLimitedError } from "@/modules/contact/service";
import { findPublishedEducation } from "@/modules/education/repository";
import { findPublishedExperience } from "@/modules/experience/repository";
import { findProfile } from "@/modules/profile/repository";
import {
  findPublishedProjectBySlug,
  findPublishedProjects,
  findPublishedProjectSlugs,
} from "@/modules/projects/repository";
import { findEnabledSections } from "@/modules/sections/repository";
import { findPublishedServices } from "@/modules/services/repository";
import { findSiteSettings } from "@/modules/settings/repository";
import { findPublishedSkillGroups } from "@/modules/skills/repository";
import { findPublishedTestimonials } from "@/modules/testimonials/repository";
import { adminApiClient, anonClient } from "../setup/supabase-test-clients";

// Runs the public repositories against the seeded local database as the anonymous role.
describe("public repositories (anonymous, through RLS)", () => {
  it("lists published projects only, featured first, with published skills", async () => {
    const projects = await findPublishedProjects(anonClient());
    const slugs = projects.map((p) => p.slug);
    expect(slugs).toContain("sample-project");
    expect(slugs).not.toContain("draft-project");
    expect(projects[0]?.is_featured).toBe(true);
    const sample = projects.find((p) => p.slug === "sample-project");
    expect(sample?.skills.map((s) => s.slug)).toEqual(["typescript", "postgresql"]);
  });

  it("applies limit and featured filters", async () => {
    expect(await findPublishedProjects(anonClient(), { limit: 1 })).toHaveLength(1);
    const featured = await findPublishedProjects(anonClient(), { featuredOnly: true });
    expect(featured.every((p) => p.is_featured)).toBe(true);
  });

  it("finds a published project by slug and never a draft", async () => {
    expect(await findPublishedProjectBySlug(anonClient(), "sample-project")).not.toBeNull();
    expect(await findPublishedProjectBySlug(anonClient(), "draft-project")).toBeNull();
    expect(await findPublishedProjectSlugs(anonClient())).not.toContain("draft-project");
  });

  it("does not return drafts even to a client that can see them", async () => {
    // The service client bypasses RLS; the explicit status filter must still hold.
    const slugs = (await findPublishedProjects(adminApiClient())).map((p) => p.slug);
    expect(slugs).not.toContain("draft-project");
  });

  it("lists published certifications only, with a limit", async () => {
    const certs = await findPublishedCertifications(anonClient());
    expect(certs.length).toBeGreaterThan(0);
    expect(certs.map((c) => c.name)).not.toContain("Draft certificate");
    expect(await findPublishedCertifications(anonClient(), { limit: 1 })).toHaveLength(1);
    const viaService = await findPublishedCertifications(adminApiClient());
    expect(viaService.map((c) => c.name)).not.toContain("Draft certificate");
  });

  it("groups published skills by category", async () => {
    const groups = await findPublishedSkillGroups(anonClient());
    const all = groups.flatMap((g) => g.skills.map((s) => s.slug));
    expect(all).toContain("typescript");
    expect(all).not.toContain("docker");
  });

  it("lists published experience, services and testimonials only, even for the service client", async () => {
    for (const client of [anonClient(), adminApiClient()]) {
      const experience = await findPublishedExperience(client);
      expect(experience.map((e) => e.company)).toContain("Sample Studio");
      expect(experience.map((e) => e.company)).not.toContain("Draft Company");
      const services = await findPublishedServices(client);
      expect(services.map((s) => s.slug)).toEqual([
        "web-applications",
        "design-systems",
        "performance-reviews",
      ]);
      const testimonials = await findPublishedTestimonials(client);
      expect(testimonials.map((t) => t.author_name)).not.toContain("Draft Person");
    }
    expect(await findPublishedServices(anonClient(), { limit: 2 })).toHaveLength(2);
  });

  it("returns published education, enabled sections, profile and settings", async () => {
    expect((await findPublishedEducation(anonClient())).length).toBeGreaterThan(0);
    const sections = await findEnabledSections(anonClient());
    expect(sections.map((s) => s.key)).toEqual([
      "hero",
      "projects",
      "experience",
      "education",
      "skills",
      "certifications",
      "services",
      "testimonials",
      "contact",
    ]);
    expect((await findProfile(anonClient()))?.full_name).toBeTruthy();
    expect((await findSiteSettings(anonClient()))?.site_title).toBeTruthy();
  });
});

describe("contact service against the database", () => {
  it("stores messages and enforces the per-IP limit", async () => {
    const ipHash = createHash("sha256").update(randomBytes(16)).digest("hex");
    const input = {
      name: "Limit Test",
      email: "limit@example.com",
      subject: "",
      message: "Rate limit integration test.",
    };
    for (let i = 0; i < 5; i++) {
      await expect(submitContactMessage(anonClient(), input, ipHash)).resolves.toEqual({ status: "sent" });
    }
    await expect(submitContactMessage(anonClient(), input, ipHash)).rejects.toBeInstanceOf(RateLimitedError);
    await adminApiClient().from("contact_messages").delete().eq("ip_hash", ipHash);
  });
});
