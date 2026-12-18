import { describe, expect, it } from "vitest";
import { employmentLabel, toBullets } from "./schema";

describe("experience helpers", () => {
  it("splits a description into bullet lines", () => {
    expect(toBullets("- Built things\n\n• Led reviews\n  Shipped  ")).toEqual([
      "Built things",
      "Led reviews",
      "Shipped",
    ]);
    expect(toBullets(null)).toEqual([]);
  });

  it("labels employment types", () => {
    expect(employmentLabel("full_time")).toBe("Full-time");
    expect(employmentLabel("other")).toBe("other");
  });
});
