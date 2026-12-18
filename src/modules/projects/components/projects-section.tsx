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
      {/* Every card is the same size: equal columns, equal rows (auto-rows-fr). */}
      <ul className="grid auto-rows-fr gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((project) => (
          <li key={project.id}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
