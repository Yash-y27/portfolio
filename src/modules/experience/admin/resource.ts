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

export const EMPLOYMENT_TYPES = [
  { value: "full_time", label: "Full-time" },
  { value: "part_time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "freelance", label: "Freelance" },
  { value: "internship", label: "Internship" },
] as const;

export const experienceResource: ResourceDef = {
  key: "experience",
  table: "experience",
  singular: "Experience",
  plural: "Experience",
  description: "Jobs, internships and freelance work.",
  schema: z
    .object({
      company: requiredText(160),
      role: requiredText(160),
      employment_type: z.enum(["full_time", "part_time", "contract", "freelance", "internship"]),
      location: optionalText(120),
      start_date: requiredDate(),
      end_date: optionalDate(),
      is_current: z.boolean(),
      description: optionalText(5000),
      logo_path: storagePath("experience", IMAGE_EXTENSIONS),
      status: status(),
    })
    .superRefine((value, ctx) => checkDateRange(value, ctx, "start_date", "end_date", "is_current")),
  fields: [
    { kind: "text", name: "role", label: "Role", required: true },
    { kind: "text", name: "company", label: "Company", required: true },
    {
      kind: "select",
      name: "employment_type",
      label: "Type",
      required: true,
      options: [...EMPLOYMENT_TYPES],
    },
    { kind: "text", name: "location", label: "Location" },
    { kind: "date", name: "start_date", label: "Start date", required: true },
    { kind: "date", name: "end_date", label: "End date" },
    { kind: "checkbox", name: "is_current", label: "I work here now" },
    {
      kind: "textarea",
      name: "description",
      label: "What you did",
      rows: 5,
      wide: true,
      help: "One point per line shows as a list.",
    },
    {
      kind: "file",
      name: "logo_path",
      label: "Company logo",
      bucket: "media",
      folder: "experience",
      accept: "image/jpeg,image/png,image/webp,image/avif",
      image: true,
      wide: true,
    },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "role", subtitle: "company" },
  searchColumns: ["company", "role"],
  hasStatus: true,
  orderable: true,
  tags: ["experience"],
};
