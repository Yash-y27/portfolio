import { Clock, Mail, MapPin } from "lucide-react";
import { detectPlatform, SocialIcon } from "@/components/icons/social-icon";
import { SectionShell } from "@/components/layout/section-shell";
import type { Profile } from "@/modules/profile/types";
import type { SectionProps } from "@/modules/sections/define-section";
import type { SocialLink } from "@/modules/settings/types";
import type { ContactConfig } from "../schema";
import { ContactForm } from "./contact-form";

export type ContactData = {
  profile: Profile | null;
  contactEmail: string | null;
  socialLinks: SocialLink[];
};

export function ContactSection({ data, config, meta }: SectionProps<ContactData, ContactConfig>) {
  const email = config.showEmail ? (data.contactEmail ?? data.profile?.public_email ?? null) : null;
  const details = [
    email ? { icon: Mail, label: "Email", value: email, href: `mailto:${email}` } : null,
    data.profile?.location
      ? { icon: MapPin, label: "Location", value: data.profile.location, href: undefined }
      : null,
    data.profile?.availability_status
      ? { icon: Clock, label: "Availability", value: data.profile.availability_status, href: undefined }
      : null,
  ].filter((d) => d !== null);

  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
      tone="tint"
    >
      <div className="relative grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground shadow-card">
          <div aria-hidden className="absolute -right-20 -top-20 size-64 rounded-full bg-brand/30 blur-3xl" />
          <h3 className="relative text-2xl font-semibold tracking-tight">Let&apos;s work together</h3>
          <p className="relative mt-3 text-primary-foreground/75">
            Tell me about your project, role or idea. I usually reply within two working days.
          </p>
          {details.length > 0 ? (
            <ul className="relative mt-8 grid gap-5">
              {details.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground/10">
                    <Icon aria-hidden className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm text-primary-foreground/70">{label}</p>
                    <p className="font-medium">
                      {href ? (
                        <a href={href} className="underline-offset-4 hover:underline">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          {data.socialLinks.length > 0 ? (
            <div className="relative mt-8 border-t border-primary-foreground/15 pt-6">
              <p className="text-sm text-primary-foreground/70">Find me on</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {data.socialLinks.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer me"
                      aria-label={link.label}
                      title={link.label}
                      className="flex size-10 items-center justify-center rounded-2xl bg-primary-foreground/10 transition-colors hover:bg-primary-foreground hover:text-primary"
                    >
                      <SocialIcon platform={detectPlatform(link.url)} className="size-4" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
        <ContactForm />
      </div>
    </SectionShell>
  );
}
