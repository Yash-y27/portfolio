import { expect, test } from "@playwright/test";

const widths = [
  { name: "phone", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "desktop", width: 1920, height: 1080 },
];

test.describe("responsive layout", () => {
  // One browser profile is enough here; widths are set explicitly.
  test.skip(({ isMobile }) => isMobile, "covered by the explicit widths below");

  for (const size of widths) {
    test(`${size.name} (${size.width}px): no horizontal scroll and the right navigation`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      for (const path of ["/", "/projects/sample-project"]) {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, path).toBeLessThanOrEqual(0);
      }
      await page.goto("/");
      const menuButton = page.getByRole("button", { name: "Open menu" });
      // The seed has more than five sections, so the full header row starts at 1280px.
      if (size.width < 1280) {
        await expect(menuButton).toBeVisible();
        await menuButton.click();
        await expect(page.locator("#mobile-nav")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("#mobile-nav")).toBeHidden();
      } else {
        await expect(menuButton).toBeHidden();
        await expect(
          page.getByRole("navigation", { name: "Main" }).first().getByRole("link", { name: "Projects" }),
        ).toBeVisible();
      }
    });
  }
});
