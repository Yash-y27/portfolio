import type { ResolvedSection } from "./resolve";

type Rendered = { key: string; node: React.ReactNode };

/**
 * Loads every resolved section in parallel and renders them in order. A section whose
 * loader fails, or that has nothing published, is left out instead of breaking the page.
 */
export async function loadAndRenderSections(
  sections: readonly ResolvedSection[],
  log: (message: string, detail?: unknown) => void = console.error,
): Promise<Rendered[]> {
  const loaded = await Promise.all(
    sections.map(async (section) => {
      try {
        const data: unknown = await section.definition.load(section.config);
        if (section.definition.isEmpty?.(data)) return null;
        return { section, data };
      } catch (error) {
        log(`[sections] Failed to load "${section.meta.key}"`, error);
        return null;
      }
    }),
  );

  let index = 0;
  return loaded.flatMap((entry) => {
    if (!entry) return [];
    const { section, data } = entry;
    // The hero carries no number; numbered sections count from 01 after it.
    const meta = { ...section.meta, index: section.meta.key === "hero" ? 0 : ++index };
    const { Component } = section.definition;
    return [{ key: meta.key, node: <Component data={data} config={section.config} meta={meta} /> }];
  });
}
