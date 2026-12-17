import { z } from "zod";
import { iconOptions } from "@/modules/admin/icon-options";
import { optionalText, requiredText, slug, status } from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

export const servicesResource: ResourceDef = {
  key: "services",
  table: "services",
  singular: "Service",
  plural: "Services",
  description: "What you offer to clients, shown as cards.",
  schema: z.object({
    title: requiredText(120),
    slug: slug(),
    description: requiredText(2000),
    icon: optionalText(120),
    status: status(),
  }),
  fields: [
    { kind: "text", name: "title", label: "Title", required: true },
    { kind: "slug", name: "slug", label: "Slug", from: "title", required: true },
    { kind: "textarea", name: "description", label: "Description", required: true, rows: 4, wide: true },
    { kind: "select", name: "icon", label: "Icon", options: iconOptions },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "title", subtitle: "description" },
  searchColumns: ["title", "description"],
  hasStatus: true,
  orderable: true,
  tags: ["services"],
};
