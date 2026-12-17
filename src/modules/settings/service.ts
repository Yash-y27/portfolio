import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabase } from "@/lib/supabase/public";
import { findSiteSettings } from "./repository";
import { parseSocialLinks } from "./schema";
import type { SiteSettings } from "./types";

export const SETTINGS_TAG = "settings";

/** Used when the settings row is missing, so the site still renders. */
export const FALLBACK_SETTINGS: SiteSettings = {
  id: "fallback",
  singleton: true,
  site_title: "Portfolio",
  site_description: "Personal portfolio",
  og_image_path: null,
  contact_email: null,
  nav_cta_label: null,
  nav_cta_href: null,
  footer_text: null,
  social_links: [],
  created_at: "",
  updated_at: "",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("days");
  cacheTag(SETTINGS_TAG);
  const row = await findSiteSettings(createPublicSupabase());
  if (!row) return FALLBACK_SETTINGS;
  return { ...row, social_links: parseSocialLinks(row.social_links) };
}

/** The current year, cached so prerendered pages do not read the clock at render time. */
export async function getCopyrightYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getUTCFullYear();
}
