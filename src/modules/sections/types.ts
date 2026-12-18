import type { Tables } from "@/lib/supabase/types";

export type SiteSectionRow = Tables<"site_sections">;

/** What every section component receives about its own configuration row. */
export type SectionMeta = {
  key: string;
  displayName: string;
  heading: string | null;
  subheading: string | null;
  /** 1-based position among rendered sections, used for the numbered eyebrow. */
  index: number;
};
