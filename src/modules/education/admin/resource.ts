import { z } from "zod";
import {
  checkDateRange,
  IMAGE_EXTENSIONS,
  optionalDate,
  optionalText,
  requiredDate,
  requiredText,
  status,
  storagePath,
} from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

export const educationResource: ResourceDef = {
  key: "education",
  table: "education",
  singular: "Education",
  plural: "Education",
  description: "Degrees, schools and courses of study.",
  schema: z
    .object({
      institution: requiredText(160),
      degree: requiredText(160),
      field_of_study: optionalText(160),
      location: optionalText(120),
      start_date: requiredDate(),
      end_date: optionalDate(),
      is_current: z.boolean(),
      grade: optionalText(60),
      description: optionalText(5000),
      logo_path: storagePath("education", IMAGE_EXTENSIONS),
      status: status(),
    })
    .superRefine((value, ctx) => checkDateRange(value, ctx, "start_date", "end_date", "is_current")),
  fields: [
    { kind: "text", name: "institution", label: "Institution", required: true },
    { kind: "text", name: "degree", label: "Degree", required: true },
    { kind: "text", name: "field_of_study", label: "Field of study" },
    { kind: "text", name: "location", label: "Location" },
    { kind: "date", name: "start_date", label: "Start date", required: true },
    { kind: "date", name: "end_date", label: "End date" },
    { kind: "checkbox", name: "is_current", label: "I study here now" },
    { kind: "text", name: "grade", label: "Grade" },
    { kind: "textarea", name: "description", label: "Description", rows: 4, wide: true },
    {
      kind: "file",
      name: "logo_path",
      label: "Logo",
      bucket: "media",
      folder: "education",
      accept: "image/jpeg,image/png,image/webp,image/avif",
      image: true,
      wide: true,
    },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "degree", subtitle: "institution" },
  searchColumns: ["institution", "degree", "field_of_study"],
  hasStatus: true,
  orderable: true,
  tags: ["education"],
};
