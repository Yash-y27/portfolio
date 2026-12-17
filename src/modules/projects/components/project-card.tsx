import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { PublicProject } from "../types";
import { ProjectCover } from "./project-cover";

const MAX_SKILLS = 4;

export function ProjectCard({ project, large = false }: { project: PublicProject; large?: boolean }) {
  const extra = project.skills.length - MAX_SKILLS;
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-card transition-shadow duration-300 hover:shadow-lg",
        large && "lg:flex-row",
      )}
    >
      <ProjectCover
        title={project.title}
        path={project.cover_image_path}
        sizes={
          large
            ? "(min-width: 1024px) 560px, 100vw"
            : "(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
        }
        className={cn("aspect-[16/10]", large && "lg:aspect-auto lg:w-3/5")}
      />
      <div className={cn("flex flex-1 flex-col gap-3 p-6", large && "lg:justify-center lg:p-8")}>
        {project.is_featured ? (
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand">Featured</p>
        ) : null}
        <h3 className={cn("text-xl font-semibold tracking-tight", large && "lg:text-2xl")}>
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-none"
          >
            {project.title}
          </Link>
        </h3>
        <p className="text-pretty text-muted-foreground">{project.summary}</p>
        {project.skills.length > 0 ? (
          <ul className="mt-auto flex flex-wrap gap-2 pt-2" aria-label="Technologies">
            {project.skills.slice(0, MAX_SKILLS).map((skill) => (
              <li key={skill.slug}>
                <Badge variant="secondary" className="rounded-full font-normal">
                  {skill.name}
                </Badge>
              </li>
            ))}
            {extra > 0 ? (
              <li>
                <Badge variant="outline" className="rounded-full font-normal">
                  +{extra}
                </Badge>
              </li>
            ) : null}
          </ul>
        ) : null}
        <span
          aria-hidden
          className="absolute right-5 top-5 flex size-10 items-center justify-center rounded-full border bg-background/90 opacity-0 shadow-card transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </div>
      {/* Visible focus ring for the stretched link. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-3xl ring-ring ring-offset-2 group-has-[a:focus-visible]:ring-2"
      />
    </article>
  );
}
