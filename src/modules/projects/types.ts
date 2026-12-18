import type { Tables } from "@/lib/supabase/types";

export type ProjectRow = Tables<"projects">;

export type ProjectSkill = { name: string; slug: string; icon: string | null };

export type PublicProject = Pick<
  ProjectRow,
  | "id"
  | "slug"
  | "title"
  | "summary"
  | "description"
  | "cover_image_path"
  | "repo_url"
  | "live_url"
  | "is_featured"
  | "start_date"
  | "end_date"
> & { skills: ProjectSkill[] };
