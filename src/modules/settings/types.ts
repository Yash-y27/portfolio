import type { Tables } from "@/lib/supabase/types";

export type SiteSettingsRow = Tables<"site_settings">;
export type SocialLink = { label: string; url: string };
export type SiteSettings = Omit<SiteSettingsRow, "social_links"> & { social_links: SocialLink[] };
