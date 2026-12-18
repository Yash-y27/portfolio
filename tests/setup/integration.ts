import { existsSync } from "node:fs";
import { vi } from "vitest";

vi.mock("server-only", () => ({}));

// Locally, read the env written by `npm run env:local`. In CI the variables are already set.
if (existsSync(".env.local") && !process.env.CI) {
  process.loadEnvFile(".env.local");
}

for (const name of [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
]) {
  if (!process.env[name]) {
    throw new Error(`${name} is not set. Run \`supabase start\` and \`npm run env:local\` first.`);
  }
}

// These tests create and delete rows and files. Never let them touch a hosted project.
const host = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname;
if (!["127.0.0.1", "localhost", "[::1]"].includes(host)) {
  throw new Error(
    `Integration tests only run against the local Supabase stack, not ${host}. Check .env.local.`,
  );
}
