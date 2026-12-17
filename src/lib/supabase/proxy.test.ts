import { describe, expect, it } from "vitest";
import { isProtectedAdminPath } from "./proxy";

describe("isProtectedAdminPath", () => {
  it.each([
    ["/admin", true],
    ["/admin/projects", true],
    ["/admin/projects/123", true],
    ["/admin/login", false],
    ["/", false],
    ["/administrator", false],
    ["/projects/admin", false],
  ])("%s -> %s", (path, expected) => {
    expect(isProtectedAdminPath(path)).toBe(expected);
  });
});
