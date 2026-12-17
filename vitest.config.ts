import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const alias = { "@": fileURLToPath(new URL("./src", import.meta.url)) };

export default defineConfig({
  plugins: [react()],
  resolve: { alias },
  test: {
    globals: true,
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          include: ["src/**/*.test.{ts,tsx}"],
          setupFiles: ["./tests/setup/unit.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          environment: "node",
          include: ["tests/integration/**/*.test.ts"],
          setupFiles: ["./tests/setup/integration.ts"],
          // Tests share one local database; run files one at a time.
          fileParallelism: false,
          testTimeout: 20_000,
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/lib/**", "src/modules/**/schema.ts", "src/modules/**/service.ts"],
      exclude: ["src/lib/supabase/database.types.ts", "src/lib/supabase/types.ts"],
      // Covers unit and integration tests together: `npm run test:coverage` (needs local Supabase).
      thresholds: { lines: 90, statements: 90, functions: 90, branches: 80 },
    },
  },
});
