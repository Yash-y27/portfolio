import { z } from "zod";
import {
  IMAGE_EXTENSIONS,
  optionalInt,
  optionalText,
  requiredText,
  status,
  storagePath,
} from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

export const testimonialsResource: ResourceDef = {
  key: "testimonials",
  table: "testimonials",
  singular: "Testimonial",
  plural: "Testimonials",
  description: "Quotes from clients and colleagues.",
  schema: z.object({
    author_name: requiredText(120),
    author_role: optionalText(120),
    author_company: optionalText(120),
    author_avatar_path: storagePath("testimonials", IMAGE_EXTENSIONS),
    quote: requiredText(2000),
    rating: optionalInt(1, 5),
    status: status(),
  }),
  fields: [
    { kind: "text", name: "author_name", label: "Name", required: true },
    { kind: "text", name: "author_role", label: "Role" },
    { kind: "text", name: "author_company", label: "Company" },
    { kind: "number", name: "rating", label: "Rating (1 to 5)", min: 1, max: 5 },
    { kind: "textarea", name: "quote", label: "Quote", required: true, rows: 4, wide: true },
    {
      kind: "file",
      name: "author_avatar_path",
      label: "Photo",
      bucket: "media",
      folder: "testimonials",
      accept: "image/jpeg,image/png,image/webp,image/avif",
      image: true,
      wide: true,
    },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "author_name", subtitle: "quote" },
  searchColumns: ["author_name", "author_company", "quote"],
  hasStatus: true,
  orderable: true,
  tags: ["testimonials"],
};
