import { describe, expect, it } from "vitest";
import { sameSkillName, skillSlug, uniqueSlug } from "./quick-add";

describe("skill quick add helpers", () => {
  it.each([
    ["Java", "java"],
    [".NET", "dot-net"],
    ["ASP.NET Core", "asp-net-core"],
    ["C#", "c-sharp"],
    ["C++", "c-plus-plus"],
    ["F#", "f-sharp"],
    ["!!!", "skill"],
  ])("slugs %s as %s", (name, slug) => {
    expect(skillSlug(name)).toBe(slug);
  });

  it("finds a free slug", () => {
    expect(uniqueSlug("java", new Set())).toBe("java");
    expect(uniqueSlug("java", new Set(["java", "java-2"]))).toBe("java-3");
  });

  it("matches names regardless of case and spacing", () => {
    expect(sameSkillName(" java ", "Java")).toBe(true);
    expect(sameSkillName("Spring  Boot", "spring boot")).toBe(true);
    expect(sameSkillName("Java", "JavaScript")).toBe(false);
  });
});
