import { z } from "zod";
import {
  IMAGE_EXTENSIONS,
  optionalDate,
  optionalHttpsUrl,
  optionalText,
  PDF_EXTENSIONS,
  requiredDate,
  requiredText,
  status,
  storagePath,
} from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

export const certificationsResource: ResourceDef = {
  key: "certifications",
  table: "certifications",
  singular: "Certification",
  plural: "Certifications",
  description: "Courses and credentials, with optional verify links and PDF certificates.",
  schema: z
    .object({
      name: requiredText(160),
      issuer: requiredText(160),
      issue_date: requiredDate(),
      expiry_date: optionalDate(),
      credential_id: optionalText(120),
      credential_url: optionalHttpsUrl(),
      image_path: storagePath("certifications", IMAGE_EXTENSIONS),
      document_path: storagePath("certifications", PDF_EXTENSIONS),
      status: status(),
    })
    .superRefine((value, ctx) => {
      if (value.expiry_date && value.expiry_date < value.issue_date) {
        ctx.addIssue({
          code: "custom",
          path: ["expiry_date"],
          message: "Expiry cannot be before the issue date.",
        });
      }
    }),
  fields: [
    { kind: "text", name: "name", label: "Name", required: true },
    { kind: "text", name: "issuer", label: "Issued by", required: true },
    { kind: "date", name: "issue_date", label: "Issue date", required: true },
    { kind: "date", name: "expiry_date", label: "Expiry date" },
    { kind: "text", name: "credential_id", label: "Credential ID" },
    { kind: "url", name: "credential_url", label: "Verify link", placeholder: "https://…" },
    {
      kind: "file",
      name: "image_path",
      label: "Badge or logo",
      bucket: "media",
      folder: "certifications",
      accept: "image/jpeg,image/png,image/webp,image/avif",
      image: true,
    },
    {
      kind: "file",
      name: "document_path",
      label: "Certificate PDF",
      bucket: "documents",
      folder: "certifications",
      accept: "application/pdf",
      image: false,
    },
    { kind: "status", name: "status", label: "Status" },
  ],
  display: { title: "name", subtitle: "issuer" },
  searchColumns: ["name", "issuer", "credential_id"],
  hasStatus: true,
  orderable: true,
  tags: ["certifications"],
};
