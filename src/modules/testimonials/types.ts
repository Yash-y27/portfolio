import type { Tables } from "@/lib/supabase/types";

export type PublicTestimonial = Pick<
  Tables<"testimonials">,
  "id" | "author_name" | "author_role" | "author_company" | "author_avatar_path" | "quote" | "rating"
>;
