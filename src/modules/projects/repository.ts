import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { ProjectSkill, PublicProject } from "./types";

const PUBLIC_COLUMNS = `
  id, slug, title, summary, description, cover_image_path, repo_url, live_url,
  is_featured, start_date, end_date,
  project_skills ( display_order, skills ( name, slug, icon ) )
` as const;

type Row = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string | null;
  cover_image_path: string | null;
  repo_url: string | null;
  live_url: string | null;
  is_featured: boolean;
  start_date: string | null;
  end_date: string | null;
  project_skills: { display_order: number; skills: ProjectSkill | null }[];
};

export function toPublicProject(row: Row): PublicProject {
  const { project_skills, ...project } = row;
  const skills = [...project_skills]
    .sort((a, b) => a.display_order - b.display_order)
    .flatMap((link) => (link.skills ? [link.skills] : []));
  return { ...project, skills };
}

/**
 * Published projects, featured first, then by display order. The explicit status filter
 * repeats what RLS enforces, so an admin-scoped client can never leak drafts here either.
 */
export async function findPublishedProjects(
  client: TypedSupabaseClient,
  options: { limit?: number; featuredOnly?: boolean } = {},
): Promise<PublicProject[]> {
  let query = client
    .from("projects")
    .select(PUBLIC_COLUMNS)
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("display_order", { ascending: true });
  if (options.featuredOnly) query = query.eq("is_featured", true);
  if (options.limit) query = query.limit(options.limit);
  const { data, error } = await query.returns<Row[]>();
  if (error) throw error;
  return data.map(toPublicProject);
}

export async function findPublishedProjectBySlug(
  client: TypedSupabaseClient,
  slug: string,
): Promise<PublicProject | null> {
  const { data, error } = await client
    .from("projects")
    .select(PUBLIC_COLUMNS)
    .eq("status", "published")
    .eq("slug", slug)
    .returns<Row[]>()
    .maybeSingle();
  if (error) throw error;
  return data ? toPublicProject(data) : null;
}

export async function findPublishedProjectSlugs(client: TypedSupabaseClient): Promise<string[]> {
  const { data, error } = await client.from("projects").select("slug").eq("status", "published");
  if (error) throw error;
  return data.map((row) => row.slug);
}
