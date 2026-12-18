import { describe, expect, it } from "vitest";
import { RESOURCES } from "./registry";
import { ADMIN_NAV, isActiveNav } from "./nav";

describe("admin navigation", () => {
  it("matches the overview exactly and other items by prefix", () => {
    expect(isActiveNav("/admin", "/admin")).toBe(true);
    expect(isActiveNav("/admin", "/admin/skills")).toBe(false);
    expect(isActiveNav("/admin/skills", "/admin/skills/new")).toBe(true);
    expect(isActiveNav("/admin/skills", "/admin/skill-categories")).toBe(false);
  });

  it("links to every editable content type", () => {
    const hrefs = ADMIN_NAV.flatMap((g) => g.items.map((i) => i.href));
    for (const resource of RESOURCES) expect(hrefs).toContain(`/admin/${resource.key}`);
  });
});
