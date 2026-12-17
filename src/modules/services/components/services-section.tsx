import { ContentIcon } from "@/components/icons/content-icon";
import { SectionShell } from "@/components/layout/section-shell";
import type { SectionProps } from "@/modules/sections/define-section";
import type { ServicesConfig } from "../schema";
import type { PublicService } from "../types";

export function ServicesSection({ data, meta }: SectionProps<PublicService[], ServicesConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
      tone="tint"
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((service) => (
          <li key={service.id}>
            <article className="h-full rounded-3xl border bg-card p-6 shadow-card">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-secondary text-brand">
                <ContentIcon name={service.icon} className="size-5" />
              </span>
              <h3 className="mt-5 font-semibold tracking-tight">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
                {service.description}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
