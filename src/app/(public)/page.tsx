import { getSiteSettings } from "@/modules/settings/service";
import { sectionRegistry } from "@/modules/sections/registry";
import { loadAndRenderSections } from "@/modules/sections/render-sections";
import { resolveSections } from "@/modules/sections/resolve";
import { listEnabledSections } from "@/modules/sections/service";

/**
 * The homepage never names a section: it renders whatever site_sections enables, in
 * the stored order, using the code registry. Hiding or reordering is a database change.
 */
export default async function HomePage() {
  const [rows, settings] = await Promise.all([listEnabledSections(), getSiteSettings()]);
  const rendered = await loadAndRenderSections(resolveSections(rows, sectionRegistry));
  const hasHero = rendered.some((section) => section.key === "hero");

  return (
    <>
      {/* Keep one h1 on the page even when the hero section is hidden. */}
      {hasHero ? null : <h1 className="sr-only">{settings.site_title}</h1>}
      {rendered.map((section) => (
        <div key={section.key}>{section.node}</div>
      ))}
    </>
  );
}
