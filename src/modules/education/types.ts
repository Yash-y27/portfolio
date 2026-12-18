import type { Tables } from "@/lib/supabase/types";

export type EducationRow = Tables<"education">;
export type PublicEducation = Pick<
  EducationRow,
  | "id"
  | "institution"
  | "degree"
  | "field_of_study"
  | "location"
  | "start_date"
  | "end_date"
  | "is_current"
  | "grade"
  | "description"
  | "logo_path"
>;
