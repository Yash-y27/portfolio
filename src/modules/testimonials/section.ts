import { defineSection } from "@/modules/sections/define-section";
import { TestimonialsSection } from "./components/testimonials-section";
import { testimonialsConfigSchema, type TestimonialsConfig } from "./schema";
import { listPublishedTestimonials } from "./service";
import type { PublicTestimonial } from "./types";

export const testimonialsSection = defineSection<PublicTestimonial[], TestimonialsConfig>({
  key: "testimonials",
  configSchema: testimonialsConfigSchema,
  load: (config) => listPublishedTestimonials({ limit: config.limit }),
  Component: TestimonialsSection,
  isEmpty: (items) => items.length === 0,
  showInNav: true,
  adminHref: "/admin/testimonials",
});
