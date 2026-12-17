import { describe, expect, it, vi } from "vitest";

// Section modules import cached services; the registry contract does not need them to run.
vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const { sectionRegistry } = await import("./registry");
const { sectionKeySchema } = await import("./schema");

describe("sectionRegistry", () => {
  it("registers every section the initial site needs", () => {
    expect(Object.keys(sectionRegistry).sort()).toEqual([
      "certifications",
      "contact",
      "education",
      "experience",
      "hero",
      "projects",
      "services",
      "skills",
      "testimonials",
    ]);
  });

  it.each(Object.entries(sectionRegistry))(
    "%s has a valid key that matches its map entry",
    (key, definition) => {
      expect(definition.key).toBe(key);
      expect(sectionKeySchema.safeParse(key).success).toBe(true);
    },
  );

  it.each(Object.entries(sectionRegistry))("%s accepts an empty config", (_key, definition) => {
    expect(definition.configSchema.safeParse({}).success).toBe(true);
  });

  it("keeps the hero out of the navigation", () => {
    expect(sectionRegistry.hero.showInNav).toBe(false);
  });
});
