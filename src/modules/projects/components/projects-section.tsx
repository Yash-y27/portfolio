import { SectionShell } from "@/components/layout/section-shell";
import type { SectionProps } from "@/modules/sections/define-section";
import type { ProjectsConfig } from "../schema";
import type { PublicProject } from "../types";
import { ProjectCard } from "./project-card";

export function ProjectsSection({ data, meta }: SectionProps<PublicProject[], ProjectsConfig>) {
  return (
    <SectionShell
      id={meta.key}
      index={meta.index}
      eyebrow={meta.displayName}
      heading={meta.heading}
      subheading={meta.subheading}
    >
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((project, i) => (
          <li key={project.id} className={i === 0 && project.is_featured ? "sm:col-span-2" : undefined}>
            <ProjectCard project={project} large={i === 0 && project.is_featured} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
