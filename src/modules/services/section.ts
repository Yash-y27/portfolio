import { defineSection } from "@/modules/sections/define-section";
import { ServicesSection } from "./components/services-section";
import { servicesConfigSchema, type ServicesConfig } from "./schema";
import { listPublishedServices } from "./service";
import type { PublicService } from "./types";

export const servicesSection = defineSection<PublicService[], ServicesConfig>({
  key: "services",
  configSchema: servicesConfigSchema,
  load: (config) => listPublishedServices({ limit: config.limit }),
  Component: ServicesSection,
  isEmpty: (items) => items.length === 0,
  showInNav: true,
  adminHref: "/admin/services",
});
