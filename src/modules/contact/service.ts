import { AppError } from "@/lib/errors";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { ContactFormValues } from "./schema";

export type SubmitOutcome = { status: "sent" } | { status: "ignored" };

export class RateLimitedError extends AppError {
  constructor() {
    super("You have sent several messages recently. Please try again a little later.", "RATE_LIMITED");
  }
}

/**
 * Stores a contact message through the rate-limited database function. Honeypot hits
 * report success without storing anything, so bots get no signal.
 */
export async function submitContactMessage(
  client: TypedSupabaseClient,
  input: ContactFormValues,
  ipHash: string,
): Promise<SubmitOutcome> {
  if (input.website) return { status: "ignored" };

  const { error } = await client.rpc("submit_contact_message", {
    p_name: input.name,
    p_email: input.email,
    p_subject: input.subject ?? "",
    p_message: input.message,
    p_ip_hash: ipHash,
  });

  if (!error) return { status: "sent" };
  if (error.message === "rate_limited") throw new RateLimitedError();
  if (error.message === "invalid_input") {
    throw new AppError("Please check your details and try again.", "VALIDATION");
  }
  throw error;
}
