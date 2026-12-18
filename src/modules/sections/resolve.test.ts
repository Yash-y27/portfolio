import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { defineSection } from "./define-section";
import { buildNavLinks, resolveSections, type SectionRegistry } from "./resolve";
import type { SiteSectionRow } from "./types";

function row(key: string, order: number, config: unknown = {}): SiteSectionRow {
  return {
    id: `id-${key}`,
    key,
    display_name: key.toUpperCase(),
    is_enabled: true,
    display_order: order,
    heading: `${key} heading`,
    subheading: null,
    config: config as SiteSectionRow["config"],
    created_at: "",
    updated_at: "",
  };
}

const registry: SectionRegistry = {
  alpha: defineSection({
    key: "alpha",
    configSchema: z.object({ limit: z.number().int().default(3) }),
    load: async () => [],
    Component: () => null,
    showInNav: true,
  }),
  beta: defineSection({
    key: "beta",
    configSchema: z.object({}),
    load: async () => null,
    Component: () => null,
    showInNav: false,
  }),
};

describe("resolveSections", () => {
  it("keeps the database order", () => {
    const resolved = resolveSections([row("beta", 0), row("alpha", 1)], registry);
    expect(resolved.map((s) => s.meta.key)).toEqual(["beta", "alpha"]);
  });

  it("skips rows that have no registered code and logs them", () => {
    const log = vi.fn();
    const resolved = resolveSections([row("alpha", 0), row("ghost", 1)], registry, log);
    expect(resolved.map((s) => s.meta.key)).toEqual(["alpha"]);
    expect(log).toHaveBeenCalledWith(expect.stringContaining('"ghost"'));
  });

  it("applies config defaults and falls back to them when config is invalid", () => {
    const log = vi.fn();
    const [valid] = resolveSections([row("alpha", 0, { limit: 5 })], registry, log);
    const [invalid] = resolveSections([row("alpha", 0, { limit: "many" })], registry, log);
    expect(valid?.config).toEqual({ limit: 5 });
    expect(invalid?.config).toEqual({ limit: 3 });
    expect(log).toHaveBeenCalledOnce();
  });

  it("passes heading and display name through as section meta", () => {
    const [resolved] = resolveSections([row("alpha", 0)], registry);
    expect(resolved?.meta).toMatchObject({ key: "alpha", displayName: "ALPHA", heading: "alpha heading" });
  });
});

describe("buildNavLinks", () => {
  it("links only sections that opt into navigation, in order", () => {
    expect(buildNavLinks([row("beta", 0), row("alpha", 1), row("ghost", 2)], registry)).toEqual([
      { href: "/#alpha", label: "ALPHA" },
    ]);
  });
});
