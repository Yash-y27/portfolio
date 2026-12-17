import { expect, test } from "@playwright/test";

test.describe("security headers (security)", () => {
  test("every page is sent with the hardening headers", async ({ request }) => {
    for (const path of ["/", "/admin/login", "/no-such-page"]) {
      const response = await request.get(path, { maxRedirects: 0 });
      const headers = response.headers();
      expect(headers["content-security-policy"], path).toContain("frame-ancestors 'none'");
      expect(headers["content-security-policy"], path).toContain("object-src 'none'");
      expect(headers["x-frame-options"], path).toBe("DENY");
      expect(headers["x-content-type-options"], path).toBe("nosniff");
      expect(headers["cross-origin-opener-policy"], path).toBe("same-origin");
      expect(headers["x-powered-by"], path).toBeUndefined();
    }
  });

  test("the admin area asks search engines not to index it", async ({ request }) => {
    const login = await request.get("/admin/login");
    expect(login.headers()["x-robots-tag"]).toContain("noindex");
    const home = await request.get("/");
    expect(home.headers()["x-robots-tag"]).toBeUndefined();
  });

  test("the homepage loads without breaking its own policy", async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (message) => {
      if (/Content Security Policy|Refused to/i.test(message.text())) violations.push(message.text());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(violations).toEqual([]);
  });
});
