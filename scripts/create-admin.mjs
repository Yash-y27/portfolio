#!/usr/bin/env node
// Creates (or promotes) the owner account and links it in admin_profiles.
// Usage: node --env-file=.env.local scripts/create-admin.mjs <email> <display name>
// The password is read from the ADMIN_PASSWORD environment variable, never from argv.
import { createClient } from "@supabase/supabase-js";

const [email, ...nameParts] = process.argv.slice(2);
const displayName = nameParts.join(" ") || "Owner";
const password = process.env.ADMIN_PASSWORD;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;

if (!email || !password || !url || !secret) {
  console.error(
    "Usage: ADMIN_PASSWORD=... node --env-file=.env.local scripts/create-admin.mjs <email> <name>",
  );
  process.exit(1);
}
if (password.length < 12) {
  console.error("ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

const admin = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

const { data: created, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
let userId = created?.user?.id;
if (error) {
  const { data: list } = await admin.auth.admin.listUsers();
  userId = list?.users.find((u) => u.email === email)?.id;
  if (!userId) {
    console.error(`Could not create user: ${error.message}`);
    process.exit(1);
  }
}

const { error: linkError } = await admin
  .from("admin_profiles")
  .upsert({ id: userId, display_name: displayName, role: "owner" });
if (linkError) {
  console.error(`Could not link admin profile: ${linkError.message}`);
  process.exit(1);
}
console.log(`Admin ready: ${email}`);
