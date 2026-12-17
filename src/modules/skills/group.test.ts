import { describe, expect, it } from "vitest";
import { normalizeSkillGroups } from "./group";
import type { PublicSkill, SkillGroup } from "./types";

const skill = (name: string, order: number): PublicSkill => ({
  id: name,
  name,
  slug: name.toLowerCase(),
  icon: null,
  proficiency: null,
  display_order: order,
});

describe("normalizeSkillGroups", () => {
  it("sorts groups and skills by display order and drops empty groups", () => {
    const groups: SkillGroup[] = [
      {
        id: "b",
        name: "Backend",
        slug: "backend",
        display_order: 1,
        skills: [skill("SQL", 1), skill("Node", 0)],
      },
      { id: "t", name: "Tools", slug: "tools", display_order: 2, skills: [] },
      { id: "f", name: "Frontend", slug: "frontend", display_order: 0, skills: [skill("React", 0)] },
    ];
    const result = normalizeSkillGroups(groups);
    expect(result.map((g) => g.name)).toEqual(["Frontend", "Backend"]);
    expect(result[1]?.skills.map((s) => s.name)).toEqual(["Node", "SQL"]);
  });

  it("breaks display-order ties alphabetically", () => {
    const [group] = normalizeSkillGroups([
      { id: "x", name: "X", slug: "x", display_order: 0, skills: [skill("Vue", 0), skill("Angular", 0)] },
    ]);
    expect(group?.skills.map((s) => s.name)).toEqual(["Angular", "Vue"]);
  });
});
