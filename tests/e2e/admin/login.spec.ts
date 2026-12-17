import { expect, test } from "@playwright/test";
import { createUser, deleteUser, type Credentials } from "./support";

// These tests start signed out.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe("admin sign-in (security)", () => {
  // Its own admin: signing out ends every session of that account, so these tests
  // must not share the account the other admin tests are signed in with.
  let admin: Credentials;
  let visitor: Credentials;

  test.beforeAll(async () => {
    admin = await createUser(true);
    visitor = await createUser(false);
  });
  test.afterAll(async () => {
    await deleteUser(admin.id);
    await deleteUser(visitor.id);
  });

  test("rejects a wrong password with a generic message", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(admin.email);
    await page.getByLabel("Password").fill("wrong-password-123");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Email or password is incorrect" })).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("refuses a valid account that is not an admin", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill(visitor.email);
    await page.getByLabel("Password").fill(visitor.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "no admin access" })).toBeVisible();
    // The session was signed out again, so the dashboard still redirects.
    await page.goto("/admin/projects");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("validates the form before calling the server", async ({ page }) => {
    await page.goto("/admin/login");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByText("Enter a valid email address.")).toBeVisible();
    await expect(page.getByText("Enter your password.")).toBeVisible();
  });

  test("signs in, returns to the requested page, and signs out", async ({ page }) => {
    await page.goto("/admin/skills");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fskills/);
    await page.getByLabel("Email").fill(admin.email);
    await page.getByLabel("Password").fill(admin.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { name: "Skills", level: 1 })).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).first().click();
    await expect(page).toHaveURL(/\/admin\/login$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test("does not send visitors to another site after sign-in", async ({ page }) => {
    await page.goto("/admin/login?next=https://evil.example/");
    await page.getByLabel("Email").fill(admin.email);
    await page.getByLabel("Password").fill(admin.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });
});
