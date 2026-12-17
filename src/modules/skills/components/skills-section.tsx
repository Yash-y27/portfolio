import { ContentIcon } from "@/components/icons/content-icon";
import { SectionShell } from "@/components/layout/section-shell";
import type { SectionProps } from "@/modules/sections/define-section";
import type { SkillsConfig } from "../schema";
import type { SkillGroup } from "../types";

function ProficiencyDots({ value }: { value: number }) {
  return (
    <span className="ml-auto flex gap-0.5" role="img" aria-label={`Proficiency ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          aria-hidden
          className={n <= value ? "size-1.5 rounded-full bg-brand" : "size-1.5 rounded-full bg-border"}
        />
      ))}
    </span>
  );
}

export function SkillsSection({ data, config, meta }: SectionProps<SkillGroup[], SkillsConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
    >
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((group) => (
          <section
            key={group.id}
            aria-labelledby={`skills-${group.slug}`}
            className="rounded-3xl border bg-card p-6 shadow-card"
          >
            <h3
              id={`skills-${group.slug}`}
              className="mb-5 text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              {group.name}
            </h3>
            <ul className="grid gap-2">
              {group.skills.map((skill) => (
                <li
                  key={skill.id}
                  className="flex items-center gap-3 rounded-2xl bg-surface-mint px-3 py-2.5 transition-colors hover:bg-accent"
                >
                  <span className="flex size-8 items-center justify-center rounded-xl bg-background">
                    <ContentIcon name={skill.icon} className="size-4 text-brand" />
                  </span>
                  <span className="font-medium">{skill.name}</span>
                  {config.showProficiency && skill.proficiency ? (
                    <ProficiencyDots value={skill.proficiency} />
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </SectionShell>
  );
}
