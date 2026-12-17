import type { Tables } from "@/lib/supabase/types";

export type PublicExperience = Pick<
  Tables<"experience">,
  | "id"
  | "company"
  | "role"
  | "employment_type"
  | "location"
  | "start_date"
  | "end_date"
  | "is_current"
  | "description"
  | "logo_path"
>;
