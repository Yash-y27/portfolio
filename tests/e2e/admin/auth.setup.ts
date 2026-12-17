import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test as setup } from "@playwright/test";
import { ADMIN_STATE, ADMIN_USER, AUTH_DIR, createUser } from "./support";

// Creates a throwaway admin account, signs in through the real login form and
// saves the session for the admin tests. The teardown project deletes the account.
setup("sign in as the admin", async ({ page }) => {
  const admin = await createUser(true);
  mkdirSync(AUTH_DIR, { recursive: true });
  writeFileSync(ADMIN_USER, JSON.stringify(admin));

  await page.goto("/admin/login");
  await page.getByLabel("Email").fill(admin.email);
  await page.getByLabel("Password").fill(admin.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview", level: 1 })).toBeVisible();
  await page.context().storageState({ path: ADMIN_STATE });
});
