import { defineSection } from "@/modules/sections/define-section";
import { getPublicProfile } from "@/modules/profile/service";
import { getSiteSettings } from "@/modules/settings/service";
import { ContactSection, type ContactData } from "./components/contact-section";
import { contactConfigSchema, type ContactConfig } from "./schema";

export const contactSection = defineSection<ContactData, ContactConfig>({
  key: "contact",
  configSchema: contactConfigSchema,
  load: async () => {
    const [profile, settings] = await Promise.all([getPublicProfile(), getSiteSettings()]);
    return { profile, contactEmail: settings.contact_email, socialLinks: settings.social_links };
  },
  Component: ContactSection,
  showInNav: true,
  adminHref: "/admin/messages",
});
