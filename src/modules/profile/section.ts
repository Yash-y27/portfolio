import { defineSection } from "@/modules/sections/define-section";
import { HeroSection, type HeroData } from "./components/hero-section";
import { heroConfigSchema, type HeroConfig } from "./schema";
import { getPublicProfile } from "./service";

export const heroSection = defineSection<HeroData, HeroConfig>({
  key: "hero",
  configSchema: heroConfigSchema,
  load: async () => ({ profile: await getPublicProfile() }),
  Component: HeroSection,
  isEmpty: (data) => data.profile === null,
  showInNav: false,
  adminHref: "/admin/profile",
});
