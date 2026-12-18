import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  checkDateRange,
  optionalDate,
  optionalHttpsUrl,
  optionalInt,
  optionalText,
  requiredText,
  slug,
} from "./fields";
import { getResource } from "./registry";

describe("admin field schemas", () => {
  it("trims text and turns empty optional values into null", () => {
    expect(requiredText(10).parse("  hi  ")).toBe("hi");
    expect(requiredText(10).safeParse("   ").success).toBe(false);
    expect(requiredText(3).safeParse("long").success).toBe(false);
    expect(optionalText(10).parse("  ")).toBeNull();
  });

  it("accepts only https links", () => {
    expect(optionalHttpsUrl().parse("https://example.com/x")).toBe("https://example.com/x");
    expect(optionalHttpsUrl().parse("")).toBeNull();
    for (const bad of ["http://example.com", "javascript:alert(1)", "example.com", "data:text/html,x"]) {
      expect(optionalHttpsUrl().safeParse(bad).success).toBe(false);
    }
  });

  it("checks slugs, dates and whole numbers", () => {
    expect(slug().safeParse("hello-world-2").success).toBe(true);
    for (const bad of ["Hello", "a--b", "-a", "a b", "ä"]) expect(slug().safeParse(bad).success).toBe(false);
    expect(optionalDate().parse("2024-02-29")).toBe("2024-02-29");
    expect(optionalDate().safeParse("2024-13-01").success).toBe(false);
    expect(optionalInt(1, 5).parse("3")).toBe(3);
    expect(optionalInt(1, 5).parse("")).toBeNull();
    expect(optionalInt(1, 5).safeParse("6").success).toBe(false);
    expect(optionalInt(1, 5).safeParse("2.5").success).toBe(false);
  });

  it("refuses an end date before the start and an end date on a current entry", () => {
    const schema = z
      .object({ start: z.string(), end: z.string().nullable(), current: z.boolean() })
      .superRefine((v, ctx) => checkDateRange(v, ctx, "start", "end", "current"));
    expect(schema.safeParse({ start: "2024-01-01", end: "2023-01-01", current: false }).success).toBe(false);
    expect(schema.safeParse({ start: "2024-01-01", end: "2024-06-01", current: true }).success).toBe(false);
    expect(schema.safeParse({ start: "2024-01-01", end: null, current: true }).success).toBe(true);
  });

  it("validates settings links and the header button link", () => {
    const settings = getResource("settings")!;
    const base = {
      site_title: "Site",
      site_description: "Description",
      contact_email: "",
      nav_cta_label: "",
      nav_cta_href: "#contact",
      footer_text: "",
      og_image_path: "",
      social_links: [{ label: "LinkedIn", url: "https://linkedin.com/in/x" }],
    };
    expect(settings.schema.safeParse(base).success).toBe(true);
    expect(settings.schema.safeParse({ ...base, nav_cta_href: "javascript:alert(1)" }).success).toBe(false);
    expect(settings.schema.safeParse({ ...base, nav_cta_href: "//evil.example" }).success).toBe(false);
    expect(
      settings.schema.safeParse({ ...base, social_links: [{ label: "X", url: "http://x.com" }] }).success,
    ).toBe(false);
  });
});
