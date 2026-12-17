import type { Metadata } from "next";
import { AdminPageHeader } from "@/modules/admin/components/page-header";
import { listSectionsForAdmin } from "@/modules/sections/admin-service";
import { SectionsManager } from "@/modules/sections/components/sections-manager";

export const metadata: Metadata = { title: "Homepage sections" };

export default async function SectionsPage() {
  const { sections, available } = await listSectionsForAdmin();
  return (
    <>
      <AdminPageHeader
        title="Homepage sections"
        description="Choose which sections appear on the homepage, in what order, and what they are called."
      />
      <SectionsManager
        sections={sections.map((s) => ({
          id: s.id,
          key: s.key,
          display_name: s.display_name,
          heading: s.heading,
          subheading: s.subheading,
          is_enabled: s.is_enabled,
          config: s.config,
          registered: s.registered,
          adminHref: s.adminHref,
        }))}
        available={available}
      />
    </>
  );
}
