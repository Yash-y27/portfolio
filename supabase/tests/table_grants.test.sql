begin;
select plan(6);

select ok(has_table_privilege('anon', 'public.projects', 'select'), 'anon can query projects (RLS filters rows)');
select ok(has_table_privilege('authenticated', 'public.projects', 'insert'), 'authenticated can attempt writes (RLS decides)');
select ok(has_table_privilege('service_role', 'public.contact_messages', 'select'), 'service_role can read contact messages');
select ok(not has_table_privilege('anon', 'public.contact_rate_limits', 'select'), 'rate-limit table is server-only');
select ok(not has_table_privilege('authenticated', 'public.login_attempts', 'select'), 'login-attempts table is server-only');
select is(
  (select count(*)::int from pg_tables where schemaname = 'public' and not rowsecurity),
  0,
  'every public table has Row Level Security on'
);

select * from finish();
rollback;
