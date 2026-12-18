import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { serviceClient, TINY_PNG } from "./admin/support";

// Uploaded photos are served through the Next.js image optimizer. It refuses local
// IPs by default, which once hid every uploaded photo when running locally.
test("uploaded images are served through the image optimizer", async ({ request }) => {
  const storage = serviceClient().storage.from("media");
  const path = `avatars/${randomUUID()}.png`;
  expect((await storage.upload(path, TINY_PNG, { contentType: "image/png" })).error).toBeNull();
  try {
    const url = storage.getPublicUrl(path).data.publicUrl;
    const response = await request.get(`/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toMatch(/^image\//);
  } finally {
    await storage.remove([path]);
  }
});
