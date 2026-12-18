-- Table privileges for the Supabase API roles.
--
-- Newer hosted Supabase projects no longer grant anon / authenticated /
-- service_role access to tables in `public` by default (local stacks still do).
-- Without these grants every PostgREST query fails with 42501 before Row Level
-- Security is even consulted. Granting here makes hosted and local identical.
--
-- These grants are NOT the access control: every table in `public` has RLS
-- enabled, and the policies in 20261218000600_rls_policies.sql decide which
-- rows each role can read or write (public: published rows only; writes:
-- admin only).

grant usage on schema public to anon, authenticated, service_role;

grant all on all tables in schema public to anon, authenticated, service_role;
grant all on all sequences in schema public to anon, authenticated, service_role;

alter default privileges for role postgres in schema public
  grant all on tables to anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant all on sequences to anon, authenticated, service_role;

-- Server-only tables, reached only through security definer functions.
revoke all on public.contact_rate_limits from anon, authenticated;
revoke all on public.login_attempts from anon, authenticated;
