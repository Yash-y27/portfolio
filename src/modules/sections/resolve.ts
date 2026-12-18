import type { SectionDefinition } from "./define-section";
import type { SectionMeta, SiteSectionRow } from "./types";

// Definitions are stored in a heterogeneous map, so the data and config types are erased here
// and re-checked at runtime by each definition's configSchema.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnySectionDefinition = SectionDefinition<any, any>;
export type SectionRegistry = Readonly<Record<string, AnySectionDefinition>>;

export type ResolvedSection = {
  definition: AnySectionDefinition;
  config: unknown;
  meta: SectionMeta;
};

type Logger = (message: string, detail?: unknown) => void;

/**
 * Matches enabled rows to registered definitions, in row order. Rows without code are
 * skipped and invalid config falls back to the schema defaults; neither breaks the page.
 */
export function resolveSections(
  rows: readonly SiteSectionRow[],
  registry: SectionRegistry,
  log: Logger = console.warn,
): ResolvedSection[] {
  const resolved: ResolvedSection[] = [];
  for (const row of rows) {
    const definition = registry[row.key];
    if (!definition) {
      log(`[sections] No registered section for key "${row.key}"; skipping.`);
      continue;
    }
    let config = definition.configSchema.safeParse(row.config ?? {});
    if (!config.success) {
      log(`[sections] Invalid config for "${row.key}"; using defaults.`, config.error.issues);
      config = definition.configSchema.safeParse({});
      if (!config.success) {
        log(`[sections] Defaults do not satisfy the config schema for "${row.key}"; skipping.`);
        continue;
      }
    }
    resolved.push({
      definition,
      config: config.data,
      meta: {
        key: row.key,
        displayName: row.display_name,
        heading: row.heading,
        subheading: row.subheading,
        index: 0,
      },
    });
  }
  return resolved;
}

export type NavLink = { href: string; label: string };

/** Header links: enabled sections that opt into navigation, in display order. */
export function buildNavLinks(rows: readonly SiteSectionRow[], registry: SectionRegistry): NavLink[] {
  return rows
    .filter((row) => registry[row.key]?.showInNav)
    .map((row) => ({ href: `/#${row.key}`, label: row.display_name }));
}
