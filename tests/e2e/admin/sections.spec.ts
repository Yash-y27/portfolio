import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

async function homepageOrder(page: Page): Promise<string[]> {
  await page.goto("/");
  return page.locator("main section[id]").evaluateAll((els) => els.map((el) => el.id));
}

/** Reloads the cached homepage until its section order passes the check. */
async function expectHomepage(page: Page, check: (ids: string[]) => void): Promise<void> {
  await expect(async () => check(await homepageOrder(page))).toPass({ timeout: 15_000 });
}

test.describe("homepage sections", () => {
  test("reorders sections and the homepage follows", async ({ page }) => {
    const before = await homepageOrder(page);
    const skills = before.indexOf("skills");
    const above = before[skills - 1]!;
    const list = page.getByRole("list", { name: "Homepage sections in order" });

    await page.goto("/admin/sections");
    await expect(page.getByRole("button", { name: "Move Skills up" })).toBeEnabled();
    const position = async () =>
      (await list.getByRole("listitem").allInnerTexts()).findIndex((t) => t.includes("skills"));
    const start = await position();
    await page.getByRole("button", { name: "Move Skills up" }).click();
    await expect.poll(position).toBe(start - 1);
    await expectHomepage(page, (ids) => expect(ids.indexOf("skills")).toBeLessThan(ids.indexOf(above)));

    await page.goto("/admin/sections");
    await page.getByRole("button", { name: "Move Skills down" }).click();
    await expect.poll(position).toBe(start);
    await expectHomepage(page, (ids) => expect(ids).toEqual(before));
  });

  test("hides and shows a section", async ({ page }) => {
    await page.goto("/admin/sections");
    const toggle = page.getByRole("switch", { name: "Show Certifications on the homepage" });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await expectHomepage(page, (ids) => expect(ids).not.toContain("certifications"));

    await page.goto("/admin/sections");
    await page.getByRole("switch", { name: "Show Certifications on the homepage" }).click();
    await expect(page.getByRole("switch", { name: "Show Certifications on the homepage" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await expectHomepage(page, (ids) => expect(ids).toContain("certifications"));
  });

  test("refuses invalid section settings", async ({ page }) => {
    await page.goto("/admin/sections");
    await page
      .getByRole("listitem")
      .filter({ hasText: "Certifications" })
      .getByRole("button", { name: "Edit" })
      .click();
    await page.getByLabel("Advanced settings (JSON)").fill('{"limit": 500}');
    await page.getByRole("button", { name: "Save section" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "not valid for this section" })).toBeVisible();
  });
});
