import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { expect, type Locator, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../../../src/lib/supabase/database.types";

export const AUTH_DIR = "tests/e2e/.auth";
export const ADMIN_STATE = `${AUTH_DIR}/admin.json`;
export const ADMIN_USER = `${AUTH_DIR}/admin-user.json`;

/** Service client for test setup and cleanup only (local Supabase). Bypasses RLS. */
export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key)
    throw new Error("Run `supabase start` and `npm run env:local` before the admin E2E tests.");
  // The E2E tests change content; refuse anything but the local stack.
  if (!["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname))
    throw new Error("The admin E2E tests only run against the local Supabase stack.");
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Credentials = { id: string; email: string; password: string };

/** A confirmed user with a random password; optionally linked as the admin. */
export async function createUser(admin: boolean): Promise<Credentials> {
  const service = serviceClient();
  const email = `e2e-${randomUUID()}@example.test`;
  const password = `pw-${randomUUID()}`;
  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("createUser failed");
  if (admin) {
    const link = await service.from("admin_profiles").insert({ id: data.user.id, display_name: "E2E admin" });
    if (link.error) throw link.error;
  }
  return { id: data.user.id, email, password };
}

export async function deleteUser(id: string): Promise<void> {
  await serviceClient().auth.admin.deleteUser(id);
}

export function readAdminUser(): Credentials | null {
  return existsSync(ADMIN_USER) ? (JSON.parse(readFileSync(ADMIN_USER, "utf8")) as Credentials) : null;
}

/** A 1×1 PNG, enough to exercise the upload path. */
export const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

/**
 * Public pages are cached. After an admin change the cache entry is expired, and a
 * prerendered page may serve one stale copy while it regenerates, so reload until
 * the change shows (or the timeout passes).
 */
export async function expectOnPublicPage(
  page: Page,
  path: string,
  find: (page: Page) => Locator,
  count: number,
): Promise<void> {
  await expect(async () => {
    await page.goto(path);
    await expect(find(page)).toHaveCount(count, { timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
}

/** Admin forms keep their submit button disabled until the page is interactive. */
export async function waitForForm(page: Page): Promise<void> {
  await expect(page.locator('form button[type="submit"]').last()).toBeEnabled();
}
