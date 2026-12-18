import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { TypedSupabaseClient } from "@/lib/supabase/types";
import type { Database } from "@/lib/supabase/database.types";

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL!;
const noSession = { auth: { persistSession: false, autoRefreshToken: false } } as const;

/** Service client for test setup only. Bypasses RLS. */
export function adminApiClient(): TypedSupabaseClient {
  return createClient<Database>(url(), process.env.SUPABASE_SECRET_KEY!, noSession);
}

export function anonClient(): TypedSupabaseClient {
  return createClient<Database>(url(), process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, noSession);
}

export type TestUser = {
  id: string;
  email: string;
  password: string;
  client: TypedSupabaseClient;
  remove: () => Promise<void>;
};

/** Creates a confirmed user, optionally an admin, and returns a client signed in as them. */
export async function createTestUser(options: { admin?: boolean } = {}): Promise<TestUser> {
  const service = adminApiClient();
  const email = `test-${randomUUID()}@example.test`;
  const password = `pw-${randomUUID()}`;

  const { data, error } = await service.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("createUser returned no user");
  const id = data.user.id;

  if (options.admin) {
    const { error: linkError } = await service
      .from("admin_profiles")
      .insert({ id, display_name: "Test admin" });
    if (linkError) throw linkError;
  }

  const client = anonClient();
  const { error: signInError } = await client.auth.signInWithPassword({ email, password });
  if (signInError) throw signInError;

  return {
    id,
    email,
    password,
    client,
    remove: async () => {
      await service.auth.admin.deleteUser(id);
    },
  };
}
