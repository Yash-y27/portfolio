import { z } from "zod";
import { iconOptions } from "@/modules/admin/icon-options";
import { optionalInt, optionalText, reference, requiredText, slug, status } from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

export const skillCategoriesResource: ResourceDef = {
  key: "skill-categories",
  table: "skill_categories",
  singular: "Skill category",
  plural: "Skill categories",
  description: "Groups that skills are shown under, such as Frontend or Tools.",
  schema: z.object({ name: requiredText(80), slug: slug() }),
  fields: [
    { kind: "text", name: "name", label: "Name", required: true },
    { kind: "slug", name: "slug", label: "Slug", from: "name", required: true },
  ],
  display: { title: "name", subtitle: "slug" },
  searchColumns: ["name", "slug"],
  hasStatus: false,
  orderable: true,
  tags: ["skills", "projects"],
};

export const skillsResource: ResourceDef = {
  key: "skills",
  table: "skills",
  singular: "Skill",
  plural: "Skills",
  description: "Technologies and tools, grouped by category on the homepage.",
  schema: z.object({
    name: requiredText(80),
    slug: slug(),
    category_id: reference("Choose a category."),
    icon: optionalText(120),
    proficiency: optionalInt(1, 5),
    status: status(),
  }),
  fields: [
    { kind: "text", name: "name", label: "Name", required: true },
    { kind: "slug", name: "slug", label: "Slug", from: "name", required: true },
    {
      kind: "select",
      name: "category_id",
      label: "Category",
      required: true,
      optionsFrom: { resource: "skill-categories", labelColumn: "name" },
    },
    { kind: "select", name: "icon", label: "Icon", options: iconOptions },
    { kind: "number", name: "proficiency", label: "Proficiency (1 to 5)", min: 1, max: 5 },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "name", subtitle: "slug" },
  searchColumns: ["name", "slug"],
  hasStatus: true,
  orderable: true,
  tags: ["skills", "projects"],
};
