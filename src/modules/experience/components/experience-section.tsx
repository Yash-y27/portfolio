import Image from "next/image";
import { Briefcase } from "lucide-react";
import { SectionShell } from "@/components/layout/section-shell";
import { formatDateRange } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { SectionProps } from "@/modules/sections/define-section";
import { employmentLabel, toBullets, type ExperienceConfig } from "../schema";
import type { PublicExperience } from "../types";

export function ExperienceSection({ data, meta }: SectionProps<PublicExperience[], ExperienceConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
    >
      <ol className="relative space-y-6 border-l border-brand/25 pl-6 sm:pl-10">
        {data.map((item) => {
          const logo = publicFileUrl("media", item.logo_path);
          const bullets = toBullets(item.description);
          return (
            <li key={item.id} className="relative">
              <span
                aria-hidden
                className="absolute top-7 -left-[31px] size-3 rounded-full border-2 border-brand bg-background sm:-left-[47px]"
              />
              <article className="rounded-3xl border bg-card p-6 shadow-card sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                      {logo ? (
                        <Image src={logo} alt="" fill sizes="48px" className="object-contain p-1.5" />
                      ) : (
                        <Briefcase aria-hidden className="size-5 text-brand" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">{item.role}</h3>
                      <p className="text-muted-foreground">
                        {item.company}
                        {item.location ? ` · ${item.location}` : ""} · {employmentLabel(item.employment_type)}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                    <time dateTime={item.start_date}>
                      {formatDateRange(item.start_date, item.end_date, item.is_current)}
                    </time>
                  </p>
                </div>
                {bullets.length > 1 ? (
                  <ul className="mt-4 list-disc space-y-1.5 pl-5 text-pretty marker:text-brand">
                    {bullets.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                ) : bullets.length === 1 ? (
                  <p className="mt-4 leading-relaxed text-pretty">{bullets[0]}</p>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>
    </SectionShell>
  );
}
