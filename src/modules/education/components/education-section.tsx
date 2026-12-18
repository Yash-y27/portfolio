import Image from "next/image";
import { GraduationCap } from "lucide-react";
import { SectionShell } from "@/components/layout/section-shell";
import { formatDateRange } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import type { SectionProps } from "@/modules/sections/define-section";
import type { EducationConfig } from "../schema";
import type { PublicEducation } from "../types";

export function EducationSection({ data, meta }: SectionProps<PublicEducation[], EducationConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
      tone="tint"
    >
      <ol className="relative space-y-6 border-l border-brand/25 pl-6 sm:pl-10">
        {data.map((item) => {
          const logo = publicFileUrl("media", item.logo_path);
          return (
            <li key={item.id} className="relative">
              <span
                aria-hidden
                className="absolute -left-[31px] top-7 size-3 rounded-full border-2 border-brand bg-background sm:-left-[47px]"
              />
              <article className="rounded-3xl border bg-card p-6 shadow-card sm:p-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                      {logo ? (
                        <Image src={logo} alt="" fill sizes="48px" className="object-contain p-1.5" />
                      ) : (
                        <GraduationCap aria-hidden className="size-5 text-brand" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">{item.degree}</h3>
                      <p className="text-muted-foreground">
                        {item.institution}
                        {item.location ? ` · ${item.location}` : ""}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground">
                    <time dateTime={item.start_date}>
                      {formatDateRange(item.start_date, item.end_date, item.is_current)}
                    </time>
                  </p>
                </div>
                {item.field_of_study || item.grade ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    {[item.field_of_study, item.grade ? `Grade: ${item.grade}` : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ) : null}
                {item.description ? (
                  <p className="mt-3 text-pretty leading-relaxed">{item.description}</p>
                ) : null}
              </article>
            </li>
          );
        })}
      </ol>
    </SectionShell>
  );
}
