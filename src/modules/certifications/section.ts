import { defineSection } from "@/modules/sections/define-section";
import { CertificationsSection } from "./components/certifications-section";
import { certificationsConfigSchema, type CertificationsConfig } from "./schema";
import { listPublishedCertifications } from "./service";
import type { PublicCertification } from "./types";

export const certificationsSection = defineSection<PublicCertification[], CertificationsConfig>({
  key: "certifications",
  configSchema: certificationsConfigSchema,
  load: (config) => listPublishedCertifications({ limit: config.limit }),
  Component: CertificationsSection,
  isEmpty: (items) => items.length === 0,
  showInNav: true,
  adminHref: "/admin/certifications",
});
