import type { Tables } from "@/lib/supabase/types";

export type MessageStatus = "new" | "read" | "archived";
/** The admin never needs the IP hash, so it is not selected. */
export type ContactMessage = Omit<Tables<"contact_messages">, "ip_hash">;
