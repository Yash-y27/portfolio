import { describe, expect, it } from "vitest";
import { sanitizeSearch } from "./search";

describe("sanitizeSearch (security)", () => {
  it("keeps ordinary words, emails and accents", () => {
    expect(sanitizeSearch("  Réact  dev ")).toBe("Réact dev");
    expect(sanitizeSearch("ada@example.com")).toBe("ada@example.com");
  });

  it("removes characters that would change the filter", () => {
    expect(sanitizeSearch("a,status.eq.draft")).toBe("a status.eq.draft");
    expect(sanitizeSearch("x),or(id.neq.0")).toBe("x or id.neq.0");
    expect(sanitizeSearch("*%\"'\\")).toBe("");
  });

  it("caps the length", () => {
    expect(sanitizeSearch("a".repeat(200))).toHaveLength(80);
    expect(sanitizeSearch(undefined)).toBe("");
  });
});
