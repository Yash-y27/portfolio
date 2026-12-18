import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("public homepage", () => {
  test("renders sections from the database in their stored order", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Developer");
    const ids = await page.locator("main section[id]").evaluateAll((els) => els.map((el) => el.id));
    const known = [
      "hero",
      "projects",
      "experience",
      "education",
      "skills",
      "certifications",
      "services",
      "testimonials",
      "contact",
    ];
    expect(ids.filter((id) => known.includes(id))).toEqual(known);
  });

  test("shows published content and never drafts", async ({ page }) => {
    await page.goto("/");
    const projects = page.locator("#projects");
    await expect(projects.getByRole("heading", { name: "Sample project" })).toBeVisible();
    await expect(page.getByText("Draft project")).toHaveCount(0);
    // Docker is a draft skill in the seed data.
    await expect(page.locator("#skills").getByText("Docker", { exact: true })).toHaveCount(0);
    await expect(page.locator("#skills").getByText("TypeScript", { exact: true })).toBeVisible();
    await expect(
      page.locator("#certifications").getByRole("heading", { name: "Sample Cloud Practitioner" }),
    ).toBeVisible();
    await expect(page.getByText("Draft certificate")).toHaveCount(0);
    await expect(
      page.locator("#experience").getByRole("heading", { name: "Full-Stack Developer" }),
    ).toBeVisible();
    await expect(page.locator("#services").getByRole("heading", { name: "Design systems" })).toBeVisible();
    await expect(page.locator("#testimonials").getByText("Sample Client")).toBeVisible();
    for (const draft of ["Draft Company", "Draft service", "Draft testimonial."]) {
      await expect(page.getByText(draft)).toHaveCount(0);
    }
  });

  test("contact section links to social profiles in a new tab", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    for (const name of ["LinkedIn", "Instagram", "Facebook", "GitHub"]) {
      const link = contact.getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
  });

  test("navigation links jump to their sections", async ({ page, isMobile }) => {
    await page.goto("/");
    if (isMobile) await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name: "Skills" })
      .first()
      .click();
    await expect(page).toHaveURL(/#skills$/);
    await expect(page.locator("#skills")).toBeInViewport();
  });

  test("gives every project card the same size", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("#projects article");
    const boxes = await cards.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height) };
      }),
    );
    expect(boxes.length).toBeGreaterThan(1);
    for (const box of boxes) expect(box).toEqual(boxes[0]);
  });

  test("opens a project detail page from its card", async ({ page }) => {
    await page.goto("/");
    await page.locator("#projects").getByRole("link", { name: "Sample project" }).click();
    await expect(page).toHaveURL(/\/projects\/sample-project$/);
    await expect(page.getByRole("heading", { level: 1, name: "Sample project" })).toBeVisible();
    await expect(page).toHaveTitle(/Sample project/);
  });

  // With Cache Components the prerendered shell is streamed first, so a request-time
  // notFound() keeps HTTP 200 and Next.js adds a noindex tag instead (documented behavior).
  test("shows not-found, with noindex, for draft and unknown projects", async ({ page }) => {
    for (const slug of ["draft-project", "does-not-exist", "__placeholder__"]) {
      await page.goto(`/projects/${slug}`);
      await expect(page.getByRole("heading", { name: "This page could not be found" }), slug).toBeVisible();
      await expect(page.locator('meta[name="robots"]'), slug).toHaveAttribute("content", /noindex/);
      await expect(page.getByText("A draft that must never appear")).toHaveCount(0);
    }
  });

  test("has SEO and Open Graph metadata from site settings", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Your Name | Portfolio");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /portfolio/i);
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      "Your Name | Portfolio",
    );
  });

  for (const path of ["/", "/projects/sample-project"]) {
    test(`${path} has no serious accessibility violations`, async ({ page }) => {
      // Measure the settled page, not mid-animation frames.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(", ")}`)).toEqual([]);
    });
  }
});

test("uses the portfolio's own tab icon instead of the framework default", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="icon"]').first().getAttribute("href");
  expect(href).toMatch(/^\/icon\.svg/);
  const icon = await request.get(href!);
  expect(icon.status()).toBe(200);
  expect(icon.headers()["content-type"]).toContain("image/svg+xml");
  expect((await request.get("/favicon.ico")).status()).toBe(404);
});
