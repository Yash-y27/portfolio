import type { z } from "zod";
import type { SectionMeta } from "./types";

export type SectionProps<TData, TConfig> = {
  data: TData;
  config: TConfig;
  meta: SectionMeta;
};

/**
 * One section type. The database row decides whether and where it renders; this
 * definition decides how it loads and renders.
 */
export type SectionDefinition<TData, TConfig> = {
  key: string;
  /** Validates site_sections.config; must give a value for {} (all defaults). */
  configSchema: z.ZodType<TConfig>;
  /** Loads published content. Must be cached and tagged inside the module's service. */
  load: (config: TConfig) => Promise<TData>;
  Component: (props: SectionProps<TData, TConfig>) => React.ReactNode;
  /** Return true to skip the section, for example when nothing is published. */
  isEmpty?: (data: TData) => boolean;
  /** Whether the section gets a link in the header navigation. */
  showInNav: boolean;
  /** Admin page that manages this section's content (used from Phase 4). */
  adminHref?: string;
};

/** Identity helper that keeps TData and TConfig inferred for each definition. */
export function defineSection<TData, TConfig>(
  definition: SectionDefinition<TData, TConfig>,
): SectionDefinition<TData, TConfig> {
  return definition;
}
