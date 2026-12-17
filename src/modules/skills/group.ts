import type { SkillGroup } from "./types";

/** Orders categories and their skills, and drops categories with no published skills. */
export function normalizeSkillGroups(groups: readonly SkillGroup[]): SkillGroup[] {
  return [...groups]
    .map((group) => ({
      ...group,
      skills: [...group.skills].sort(
        (a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name),
      ),
    }))
    .filter((group) => group.skills.length > 0)
    .sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name));
}
