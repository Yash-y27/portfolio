import { describe, expect, it } from "vitest";
import { parseSocialLinks } from "./schema";

describe("parseSocialLinks (security)", () => {
  it("keeps valid HTTPS links and drops everything else", () => {
    expect(
      parseSocialLinks([
        { label: "GitHub", url: "https://github.com/example" },
        { label: "Bad", url: "javascript:alert(1)" },
        { label: "Plain", url: "http://example.com" },
        { label: "", url: "https://example.com" },
        "not an object",
        null,
      ]),
    ).toEqual([{ label: "GitHub", url: "https://github.com/example" }]);
  });

  it("returns an empty list for anything that is not an array", () => {
    expect(parseSocialLinks(null)).toEqual([]);
    expect(parseSocialLinks({ label: "x" })).toEqual([]);
  });
});
