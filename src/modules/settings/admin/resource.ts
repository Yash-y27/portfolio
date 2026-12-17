import { z } from "zod";
import {
  IMAGE_EXTENSIONS,
  optionalEmail,
  optionalText,
  requiredText,
  socialLinks,
  storagePath,
} from "@/modules/admin/fields";
import type { ResourceDef } from "@/modules/admin/types";

/** A section anchor (#contact), a site path (/projects/x) or a full https link. */
const navHref = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^(#[a-z0-9_-]+|\/(?!\/)\S*|https:\/\/\S+)$/i.test(v), {
    message: "Use #section, /path or a full https:// link.",
  })
  .transform((v) => (v === "" ? null : v));

export const settingsResource: ResourceDef = {
  key: "settings",
  table: "site_settings",
  singular: "Site settings",
  plural: "Site settings",
  description: "Site title, search description, header button, footer and social links.",
  singleton: true,
  schema: z.object({
    site_title: requiredText(120),
    site_description: requiredText(300),
    contact_email: optionalEmail(),
    nav_cta_label: optionalText(40),
    nav_cta_href: navHref,
    footer_text: optionalText(300),
    og_image_path: storagePath("og", IMAGE_EXTENSIONS),
    social_links: socialLinks(),
  }),
  fields: [
    { kind: "text", name: "site_title", label: "Site title", required: true },
    { kind: "email", name: "contact_email", label: "Contact email", help: "Shown in the contact section." },
    {
      kind: "textarea",
      name: "site_description",
      label: "Search description",
      required: true,
      rows: 2,
      wide: true,
      help: "Shown by search engines and link previews.",
    },
    { kind: "text", name: "nav_cta_label", label: "Header button label", placeholder: "Contact me" },
    { kind: "text", name: "nav_cta_href", label: "Header button link", placeholder: "#contact" },
    { kind: "textarea", name: "footer_text", label: "Footer text", rows: 2, wide: true },
    {
      kind: "links",
      name: "social_links",
      label: "Social links",
      wide: true,
      help: "LinkedIn, GitHub, Instagram, Facebook and more. The icon is picked from the link.",
    },
    {
      kind: "file",
      name: "og_image_path",
      label: "Link preview image",
      bucket: "media",
      folder: "og",
      accept: "image/jpeg,image/png,image/webp,image/avif",
      image: true,
      wide: true,
      help: "1200 × 630 pixels works best.",
    },
  ],
  display: { title: "site_title" },
  searchColumns: [],
  hasStatus: false,
  orderable: false,
  tags: ["settings"],
};
