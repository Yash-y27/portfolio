import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";

// A fresh client IP per test keeps runs independent of the contact rate limit.
test.use({ extraHTTPHeaders: { "x-forwarded-for": `198.51.100.${randomBytes(1)[0]}` } });

test.describe("contact form", () => {
  test("shows validation errors and does not send", async ({ page }) => {
    let posted = false;
    page.on("request", (req) => {
      if (req.url().endsWith("/api/contact")) posted = true;
    });
    await page.goto("/#contact");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(page.getByText("Please write at least 10 characters")).toBeVisible();
    expect(posted).toBe(false);
  });

  test("sends a message and confirms it", async ({ page }) => {
    await page.goto("/#contact");
    const form = page.getByRole("form", { name: "Contact form" });
    await form.getByLabel("Name").fill("E2E Visitor");
    await form.getByLabel("Email").fill("e2e@example.com");
    await form.getByLabel("Message").fill("Hello from the end-to-end test suite.");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByRole("status")).toContainText("Message sent");
  });

  test("shows a friendly error when the server refuses", async ({ page }) => {
    await page.route("**/api/contact", (route) =>
      route.fulfill({ status: 429, json: { ok: false, error: "You have sent several messages recently." } }),
    );
    await page.goto("/#contact");
    const form = page.getByRole("form", { name: "Contact form" });
    await form.getByLabel("Name").fill("E2E Visitor");
    await form.getByLabel("Email").fill("e2e@example.com");
    await form.getByLabel("Message").fill("Hello from the end-to-end test suite.");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect(page.getByText("You have sent several messages recently.")).toBeVisible();
  });
});
