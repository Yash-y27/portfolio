import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectOnPublicPage, serviceClient, TINY_PNG, waitForForm } from "./support";

test.describe.configure({ mode: "serial" });

test.describe("admin content editing", () => {
  test("adds a skill, publishes it, and the homepage shows it", async ({ page }) => {
    const name = `Playwright ${Date.now()}`;
    await page.goto("/admin/skills/new");
    await waitForForm(page);
    await page.getByLabel("Name").fill(name);
    // The slug fills itself from the name.
    await expect(page.getByLabel("Slug")).toHaveValue(/^playwright-\d+$/);
    await page.getByLabel("Category").selectOption({ label: "Tools" });
    await page.getByText("Published", { exact: true }).click();
    await page.getByRole("button", { name: "Create skill" }).click();

    await expect(page.getByText("Skill created.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/skills\/[0-9a-f-]{36}\?created=1/);

    await expectOnPublicPage(page, "/", (p) => p.locator("#skills").getByText(name, { exact: true }), 1);

    // Clean up through the UI: delete from the list.
    await page.goto(`/admin/skills?q=${encodeURIComponent(name)}`);
    await page.getByRole("button", { name: `Delete ${name}` }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect(page.getByText("Nothing matches that search.")).toBeVisible();
    await expectOnPublicPage(page, "/", (p) => p.locator("#skills").getByText(name, { exact: true }), 0);
  });

  test("shows field errors and keeps the input", async ({ page }) => {
    await page.goto("/admin/projects/new");
    await waitForForm(page);
    await page.getByLabel("Title").fill("Broken links");
    await page.getByLabel("Summary").fill("A project with a bad link.");
    await page.getByLabel("Live site link").fill("http://not-https.example");
    await page.getByRole("button", { name: "Create project" }).click();
    await expect(page.getByText("Use a full link that starts with https://")).toBeVisible();
    await expect(page.getByLabel("Title")).toHaveValue("Broken links");
    await expect(page).toHaveURL(/\/admin\/projects\/new$/);
  });

  test("edits a project and unpublishes and republishes it", async ({ page }) => {
    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("link", { name: "Sample project", exact: true }).click();
    await waitForForm(page);
    const summary = page.getByLabel("Summary");
    const original = await summary.inputValue();
    await summary.fill("Updated from the admin E2E test.");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();

    await expectOnPublicPage(
      page,
      "/projects/sample-project",
      (p) => p.getByText("Updated from the admin E2E test."),
      1,
    );

    // Unpublish from the list, check the public page hides it, then publish again.
    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("button", { name: "Unpublish Sample project" }).click();
    await expect(page.getByRole("button", { name: "Publish Sample project" })).toBeVisible();
    await expectOnPublicPage(
      page,
      "/",
      (p) => p.locator("#projects").getByRole("heading", { name: "Sample project" }),
      0,
    );

    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("button", { name: "Publish Sample project" }).click();
    await expect(page.getByRole("button", { name: "Unpublish Sample project" })).toBeVisible();
    await expectOnPublicPage(
      page,
      "/",
      (p) => p.locator("#projects").getByRole("heading", { name: "Sample project" }),
      1,
    );

    // Restore the seed text.
    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("link", { name: "Sample project", exact: true }).click();
    await waitForForm(page);
    await page.getByLabel("Summary").fill(original);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
  });

  test("adds a brand-new skill from the project form and shows it on the project page", async ({ page }) => {
    const service = serviceClient();
    const name = `Kotlin ${Date.now().toString(36)}`;
    const hadOther = Boolean(
      (await service.from("skill_categories").select("id").eq("slug", "other").maybeSingle()).data,
    );
    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("link", { name: "Sample project", exact: true }).click();
    await waitForForm(page);

    await page.getByLabel("Search or add").fill(name);
    await page.getByRole("button", { name: `Add “${name}”` }).click();
    await expect(page.getByRole("button", { name, exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();

    await expectOnPublicPage(page, "/projects/sample-project", (p) => p.getByText(name, { exact: true }), 1);

    // Clean up: unlink happens through the cascade when the skill is deleted.
    await service.from("skills").delete().eq("name", name);
    if (!hadOther) await service.from("skill_categories").delete().eq("slug", "other");
  });

  test("uploads a cover image, then removes it and deletes the file", async ({ page }) => {
    const service = serviceClient();
    await page.goto("/admin/projects?q=Sample project");
    await page.getByRole("link", { name: "Sample project", exact: true }).click();
    await waitForForm(page);

    await page
      .getByLabel("Cover image")
      .setInputFiles({ name: "cover.png", mimeType: "image/png", buffer: TINY_PNG });
    await expect(page.getByRole("img", { name: "Current upload" })).toBeVisible();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();

    const { data: saved } = await service
      .from("projects")
      .select("cover_image_path")
      .eq("slug", "sample-project")
      .single();
    const path = saved?.cover_image_path;
    expect(path).toMatch(/^projects\/[0-9a-f-]{36}\.png$/);
    const listed = await service.storage.from("media").list("projects");
    expect(listed.data?.map((f) => `projects/${f.name}`)).toContain(path);

    await page.getByRole("button", { name: "Remove" }).click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
    const after = await service.storage.from("media").list("projects");
    expect(after.data?.map((f) => `projects/${f.name}`)).not.toContain(path);
  });

  test("refuses files of the wrong type before uploading", async ({ page }) => {
    await page.goto("/admin/projects/new");
    await waitForForm(page);
    await page
      .getByLabel("Cover image")
      .setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
    await expect(page.getByRole("alert").filter({ hasText: "Use a JPG, PNG, WebP or AVIF" })).toBeVisible();
  });

  test("edits the profile headline shown in the hero", async ({ page }) => {
    await page.goto("/admin/profile");
    await waitForForm(page);
    const headline = page.getByLabel("Headline");
    const original = await headline.inputValue();
    await headline.fill("Product Engineer");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
    await expectOnPublicPage(
      page,
      "/",
      (p) => p.getByRole("heading", { level: 1, name: /Product Engineer/ }),
      1,
    );

    await page.goto("/admin/profile");
    await waitForForm(page);
    await page.getByLabel("Headline").fill(original);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Changes saved.")).toBeVisible();
  });

  test("admin pages have no serious accessibility violations", async ({ page }) => {
    for (const path of [
      "/admin",
      "/admin/projects",
      "/admin/projects/new",
      "/admin/settings",
      "/admin/sections",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      // Scan the interactive page, not the loading state with its dimmed buttons.
      if (await page.locator('form button[type="submit"]').count()) await waitForForm(page);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious, `${path}: ${serious.map((v) => v.id).join(", ")}`).toEqual([]);
    }
  });

  test("the menu works on a phone-sized screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/admin");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Certifications" }).click();
    await expect(page.getByRole("heading", { name: "Certifications", level: 1 })).toBeVisible();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);
  });
});
