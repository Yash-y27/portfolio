import { Clock, Mail, MapPin } from "lucide-react";
import { SectionShell } from "@/components/layout/section-shell";
import type { Profile } from "@/modules/profile/types";
import type { SectionProps } from "@/modules/sections/define-section";
import type { ContactConfig } from "../schema";
import { ContactForm } from "./contact-form";

export type ContactData = { profile: Profile | null; contactEmail: string | null };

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
      tone="mint"
    >
      <div className="relative grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground shadow-card">
          <div aria-hidden className="absolute -right-20 -top-20 size-64 rounded-full bg-brand/30 blur-3xl" />
          <h3 className="relative font-serif text-3xl italic">Let&apos;s work together</h3>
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
        </aside>
        <ContactForm />
      </div>
    </SectionShell>
  );
}
