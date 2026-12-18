import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { isAdminAction } from "@/lib/auth/admin-action";

// Every Server Action file is found by reading the source tree, so a new file is
// audited automatically. Every export must be built with adminAction() (which
// checks the session and the admin role first), unless it is on the short list
// of actions that are public by design.

vi.mock("next/cache", () => ({ updateTag: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: vi.fn() }));

const ROOT = join(process.cwd(), "src");

/** Public by design, each with a reason. */
const PUBLIC_ACTIONS: Record<string, string> = {
  "modules/auth/actions.ts#signInAction": "the sign-in form itself; checks the admin role before redirecting",
  "modules/auth/actions.ts#signOutAction": "only ends the caller's own session",
  "modules/auth/actions.ts#verifyMfaAction":
    "the second sign-in step; checks the admin role before redirecting",
};

/** Route Handlers reachable without signing in. Any new one must be reviewed and added here. */
const PUBLIC_ROUTES = ["app/api/contact/route.ts"];

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const files = walk(ROOT);
const actionFiles = files.filter((file) => /^\s*["']use server["']/.test(readFileSync(file, "utf8")));
const routeFiles = files.filter((file) => /[\\/]route\.ts$/.test(file)).map((file) => relative(ROOT, file));

describe("server action audit (security)", () => {
  it("finds the action files", () => {
    expect(actionFiles.length).toBeGreaterThanOrEqual(4);
  });

  it.each(actionFiles.map((file) => [relative(ROOT, file), file]))(
    "%s exports only checked actions",
    async (name, file) => {
      const mod = (await import(/* @vite-ignore */ file)) as Record<string, unknown>;
      const exported = Object.entries(mod);
      expect(exported.length).toBeGreaterThan(0);
      for (const [exportName, value] of exported) {
        const key = `${name.replaceAll("\\", "/")}#${exportName}`;
        if (key in PUBLIC_ACTIONS) continue;
        expect(isAdminAction(value), `${key} must be built with adminAction()`).toBe(true);
      }
    },
  );

  it("has no unexpected public Route Handlers", () => {
    expect(routeFiles.map((f) => f.replaceAll("\\", "/")).sort()).toEqual(PUBLIC_ROUTES);
  });
});
