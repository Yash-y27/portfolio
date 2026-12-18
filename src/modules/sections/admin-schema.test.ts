import { describe, expect, it } from "vitest";
import { defaultSectionName, parseConfigJson } from "./admin-schema";

describe("parseConfigJson", () => {
  it("accepts objects and treats empty text as {}", () => {
    expect(parseConfigJson('{"limit": 3}')).toEqual({ ok: true, value: { limit: 3 } });
    expect(parseConfigJson("  ")).toEqual({ ok: true, value: {} });
  });

  it.each(["[1,2]", "3", "null", '"text"', "{bad"])("refuses %s", (text) => {
    expect(parseConfigJson(text).ok).toBe(false);
  });
});

describe("defaultSectionName", () => {
  it("capitalizes and spaces the key", () => {
    expect(defaultSectionName("certifications")).toBe("Certifications");
    expect(defaultSectionName("case_studies")).toBe("Case studies");
  });
});
