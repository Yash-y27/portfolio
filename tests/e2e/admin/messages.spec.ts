import { randomBytes } from "node:crypto";
import { expect, test } from "@playwright/test";
import { serviceClient } from "./support";

test.describe("messages inbox", () => {
  test("shows a new message, marks it read, archives and deletes it", async ({ page }) => {
    const subject = `E2E inbox ${Date.now()}`;
    const { error } = await serviceClient()
      .from("contact_messages")
      .insert({
        name: "Grace Hopper",
        email: "grace@example.com",
        subject,
        message: "<b>Hello</b> from the inbox test.",
        ip_hash: randomBytes(32).toString("hex"),
      });
    expect(error).toBeNull();

    await page.goto(`/admin/messages?q=${encodeURIComponent(subject)}`);
    await page.getByRole("link", { name: new RegExp(subject) }).click();
    await expect(page.getByRole("heading", { name: subject, level: 1 })).toBeVisible();
    // Visitor input is shown as text, never as HTML.
    await expect(page.getByRole("article").getByText("<b>Hello</b> from the inbox test.")).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark as unread" })).toBeVisible();

    await page.getByRole("button", { name: "Archive" }).click();
    await expect(page.getByRole("button", { name: "Move to inbox" })).toBeVisible();

    await page.getByRole("button", { name: "Delete" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
    await expect(page).toHaveURL(/\/admin\/messages$/);
    await page.goto(`/admin/messages?status=archived&q=${encodeURIComponent(subject)}`);
    await expect(page.getByText("No messages match.")).toBeVisible();
  });
});
