import type { Tables } from "@/lib/supabase/types";

export type PublicService = Pick<Tables<"services">, "id" | "title" | "slug" | "description" | "icon">;
