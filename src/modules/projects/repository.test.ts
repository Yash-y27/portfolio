import { describe, expect, it } from "vitest";
import { toPublicProject } from "./repository";

describe("toPublicProject", () => {
  it("flattens linked skills in their display order and drops hidden ones", () => {
    const project = toPublicProject({
      id: "p1",
      slug: "demo",
      title: "Demo",
      summary: "Summary",
      description: null,
      cover_image_path: null,
      repo_url: null,
      live_url: null,
      is_featured: false,
      start_date: null,
      end_date: null,
      project_skills: [
        { display_order: 2, skills: { name: "SQL", slug: "sql", icon: null } },
        { display_order: 0, skills: { name: "React", slug: "react", icon: "atom" } },
        // A draft skill comes back as null through RLS.
        { display_order: 1, skills: null },
      ],
    });
    expect(project.skills.map((s) => s.slug)).toEqual(["react", "sql"]);
    expect(project).not.toHaveProperty("project_skills");
  });
});
