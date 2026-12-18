import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { publicEnv } from "@/lib/env";
import { initials } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import { getPublicProfile } from "@/modules/profile/service";
import { sectionRegistry } from "@/modules/sections/registry";
import { buildNavLinks } from "@/modules/sections/resolve";
import { listEnabledSections } from "@/modules/sections/service";
import { getCopyrightYear, getSiteSettings } from "@/modules/settings/service";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const ogImage = publicFileUrl("media", settings.og_image_path);
  return {
    metadataBase: new URL(publicEnv().NEXT_PUBLIC_SITE_URL),
    title: { default: settings.site_title, template: `%s | ${settings.site_title}` },
    description: settings.site_description,
    openGraph: {
      type: "website",
      title: settings.site_title,
      description: settings.site_description,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: { card: ogImage ? "summary_large_image" : "summary" },
  };
}

export default async function PublicLayout({ children }: LayoutProps<"/">) {
  const [settings, profile, rows, year] = await Promise.all([
    getSiteSettings(),
    getPublicProfile(),
    listEnabledSections(),
    getCopyrightYear(),
  ]);
  const ownerName = profile?.full_name ?? settings.site_title;
  const links = buildNavLinks(rows, sectionRegistry);
  const cta =
    settings.nav_cta_label && settings.nav_cta_href
      ? {
          label: settings.nav_cta_label,
          href: settings.nav_cta_href.startsWith("#") ? `/${settings.nav_cta_href}` : settings.nav_cta_href,
        }
      : null;

  return (
    <>
      <SiteHeader brandName={ownerName} brandInitials={initials(ownerName)} links={links} cta={cta} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter
        ownerName={ownerName}
        footerText={settings.footer_text}
        links={links}
        socialLinks={settings.social_links}
        year={year}
      />
    </>
  );
}
