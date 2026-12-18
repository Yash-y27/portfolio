import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateRange, toParagraphs } from "@/lib/format";
import { publicFileUrl } from "@/lib/storage/public-url";
import { ProjectCover } from "@/modules/projects/components/project-cover";
import { getPublishedProject, listPublishedProjectSlugs } from "@/modules/projects/service";

/** Rendered when nothing is published yet, so the build can validate the route. */
const PLACEHOLDER_SLUG = "__placeholder__";

export async function generateStaticParams() {
  const slugs = await listPublishedProjectSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: PLACEHOLDER_SLUG }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = slug === PLACEHOLDER_SLUG ? null : await getPublishedProject(slug);
  if (!project) return { title: "Project not found" };
  const cover = publicFileUrl("media", project.cover_image_path);
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      ...(cover ? { images: [{ url: cover }] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  if (slug === PLACEHOLDER_SLUG) notFound();
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  const dates = formatDateRange(project.start_date, project.end_date);
  const paragraphs = toParagraphs(project.description);

  return (
    <article className="pb-24 pt-10 sm:pt-14">
      <Container className="max-w-4xl">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 rounded-full text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" /> All projects
        </Link>
        <header className="mt-8">
          {dates ? <p className="text-sm text-muted-foreground">{dates}</p> : null}
          <h1 className="mt-2 text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 text-pretty text-lg text-muted-foreground">{project.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {project.live_url ? (
              <Button asChild className="rounded-full">
                <a href={project.live_url} target="_blank" rel="noopener noreferrer">
                  Visit live site <ExternalLink aria-hidden />
                </a>
              </Button>
            ) : null}
            {project.repo_url ? (
              <Button asChild variant="outline" className="rounded-full">
                <a href={project.repo_url} target="_blank" rel="noopener noreferrer">
                  Source code <Code2 aria-hidden />
                </a>
              </Button>
            ) : null}
          </div>
        </header>
        <ProjectCover
          title={project.title}
          path={project.cover_image_path}
          sizes="(min-width: 896px) 896px, 100vw"
          priority
          className="mt-10 aspect-[16/9] rounded-3xl border shadow-card"
        />
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_220px]">
          <div className="space-y-5 text-pretty text-lg leading-relaxed">
            {paragraphs.length > 0 ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>{project.summary}</p>}
          </div>
          {project.skills.length > 0 ? (
            <aside>
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Built with
              </h2>
              <ul className="flex flex-wrap gap-2">
                {project.skills.map((skill) => (
                  <li key={skill.slug}>
                    <Badge variant="secondary" className="rounded-full font-normal">
                      {skill.name}
                    </Badge>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </Container>
    </article>
  );
}
