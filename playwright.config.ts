import { existsSync } from "node:fs";
import { defineConfig, devices } from "@playwright/test";

if (existsSync(".env.local") && !process.env.CI) process.loadEnvFile(".env.local");

const port = Number(process.env.E2E_PORT ?? 3100);
const baseURL = `http://localhost:${port}`;
// Set PW_CHANNEL=chrome to use an installed Google Chrome instead of Playwright's Chromium.
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  // The JSON report feeds scripts/check-security-tests.mjs in CI.
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }], ["json", { outputFile: "reports/playwright.json" }]]
    : [["list"], ["json", { outputFile: "reports/playwright.json" }]],
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    // Public site tests run first, on desktop and phone sizes.
    {
      name: "desktop",
      testIgnore: /admin\//,
      use: { ...devices["Desktop Chrome"], channel, viewport: { width: 1280, height: 800 } },
    },
    { name: "mobile", testIgnore: /admin\//, use: { ...devices["Pixel 7"], channel } },
    // Admin tests change content, so they run after the public tests, one file at a time.
    {
      name: "admin-setup",
      testMatch: /admin\/auth\.setup\.ts/,
      dependencies: ["desktop", "mobile"],
      teardown: "admin-teardown",
      use: { ...devices["Desktop Chrome"], channel },
    },
    { name: "admin-teardown", testMatch: /admin\/auth\.teardown\.ts/ },
    {
      name: "admin",
      testMatch: /admin\/.*\.spec\.ts/,
      dependencies: ["admin-setup"],
      fullyParallel: false,
      use: {
        ...devices["Desktop Chrome"],
        channel,
        viewport: { width: 1280, height: 800 },
        storageState: "tests/e2e/.auth/admin.json",
      },
    },
  ],
  webServer: {
    // Tests run against a production build, not the dev server.
    command: `npm run build && npm run start -- --port ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
  },
});
