import { expect, test, type Page } from "@playwright/test";
import { totp } from "../../setup/totp";
import { createUser, deleteUser, type Credentials } from "./support";

// Starts signed out, with its own admin, because turning on two-step sign-in
// changes what the account needs at the next sign-in.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("two-step sign-in (security)", () => {
  let admin: Credentials;

  test.beforeAll(async () => {
    admin = await createUser(true);
  });
  test.afterAll(async () => {
    await deleteUser(admin.id);
  });

  async function signIn(page: Page) {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(admin.email);
    await page.getByLabel("Password").fill(admin.password);
    await page.getByRole("button", { name: "Sign in" }).click();
  }

  test("turns on, then asks for the code at every sign-in", async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();

    await page.getByRole("link", { name: "Two-step sign-in" }).first().click();
    await expect(page.getByRole("heading", { name: "Two-step sign-in is off" })).toBeVisible();
    await page.getByRole("button", { name: "Set up authenticator app" }).click();
    await expect(page.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
    const secret = (await page.getByTestId("mfa-secret").textContent())!.trim();

    await page.getByLabel("Code from the app").fill("000000");
    await page.getByRole("button", { name: "Turn on" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "That code did not work" })).toBeVisible();
    await page.getByLabel("Code from the app").fill(totp(secret));
    await page.getByRole("button", { name: "Turn on" }).click();
    await expect(page.getByRole("heading", { name: "Two-step sign-in is on" })).toBeVisible();

    // Sign out and back in: the password alone now stops at the code page.
    await page.getByRole("button", { name: "Sign out" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await signIn(page);
    await expect(page).toHaveURL(/\/admin\/login\/verify/);
    // A password-only session cannot open the dashboard directly either.
    await page.goto("/admin/projects");
    await expect(page).toHaveURL(/\/admin\/login\/verify/);

    await page.getByLabel("Authenticator code").fill("000000");
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "That code did not work" })).toBeVisible();
    await page.getByLabel("Authenticator code").fill(totp(secret));
    await page.getByRole("button", { name: "Verify" }).click();
    await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();

    // Turning it off needs a current code.
    await page.goto("/admin/security");
    await page.getByLabel("To turn it off, enter a current code").fill(totp(secret));
    await page.getByRole("button", { name: "Turn off" }).click();
    await expect(page.getByRole("heading", { name: "Two-step sign-in is off" })).toBeVisible();
  });
});
