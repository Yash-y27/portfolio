export type AdminNavItem = { href: string; label: string; icon: string; badge?: "unread" };
export type AdminNavGroup = { label: string; items: AdminNavItem[] };

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "General",
    items: [
      { href: "/admin", label: "Overview", icon: "overview" },
      { href: "/admin/messages", label: "Messages", icon: "messages", badge: "unread" },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/projects", label: "Projects", icon: "projects" },
      { href: "/admin/skills", label: "Skills", icon: "skills" },
      { href: "/admin/skill-categories", label: "Skill categories", icon: "categories" },
      { href: "/admin/experience", label: "Experience", icon: "experience" },
      { href: "/admin/education", label: "Education", icon: "education" },
      { href: "/admin/certifications", label: "Certifications", icon: "certifications" },
      { href: "/admin/services", label: "Services", icon: "services" },
      { href: "/admin/testimonials", label: "Testimonials", icon: "testimonials" },
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/profile", label: "Profile", icon: "profile" },
      { href: "/admin/sections", label: "Homepage sections", icon: "sections" },
      { href: "/admin/settings", label: "Settings", icon: "settings" },
      { href: "/admin/security", label: "Two-step sign-in", icon: "security" },
    ],
  },
];

/** The nav item for a path: exact match for the overview, prefix match for the rest. */
export function isActiveNav(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}
