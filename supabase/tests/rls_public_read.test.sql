-- Anonymous visitors and signed-in non-admins see published content only and write nothing.
begin;
select plan(20);

insert into auth.users (id, email, aud, role)
values ('aaaaaaaa-0000-4000-8000-000000000002', 'visitor@test.local', 'authenticated', 'authenticated');

update public.site_sections set is_enabled = false where key = 'education';

-- ---------- anon ----------
set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select is((select count(*)::int from public.skills), 3, 'anon sees only published skills');
select is((select count(*)::int from public.projects), 1, 'anon sees only published projects');
select is((select slug from public.projects), 'sample-project', 'the visible project is the published one');
select is((select count(*)::int from public.project_skills), 2, 'anon does not see links to draft skills');
select is((select count(*)::int from public.site_sections), 4, 'anon sees enabled sections only');
select is((select count(*)::int from public.profiles), 1, 'anon reads the profile');
select is((select count(*)::int from public.contact_messages), 0, 'anon cannot read contact messages');
select is((select count(*)::int from public.admin_profiles), 0, 'anon cannot read admin profiles');
select throws_ok(
  'select * from public.contact_rate_limits', '42501', null,
  'anon has no access to rate limit rows');
select throws_ok(
  $$insert into public.skills (category_id, name, slug) values ('10000000-0000-4000-8000-000000000001', 'Hack', 'hack')$$,
  '42501', null, 'anon cannot insert skills');
select throws_ok(
  $$insert into public.contact_messages (name, email, message, ip_hash) values ('a', 'a@b.co', 'hello there!', repeat('a', 64))$$,
  '42501', null, 'anon cannot insert messages directly');
select results_eq(
  $$with u as (update public.projects set title = 'Hacked' returning 1) select count(*)::int from u$$,
  array[0], 'anon updates no projects');
select results_eq(
  $$with d as (delete from public.skills returning 1) select count(*)::int from d$$,
  array[0], 'anon deletes no skills');
select throws_ok(
  $$select public.reorder_sections(array['10000000-0000-4000-8000-000000000001']::uuid[])$$,
  '42501', null, 'anon cannot call reorder_sections');

-- ---------- signed-in, not an admin ----------
reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);

select is((select public.is_admin()), false, 'a signed-in non-admin is not an admin');
select is((select count(*)::int from public.skills), 3, 'non-admin sees only published skills');
select throws_ok(
  $$insert into public.projects (slug, title, summary) values ('x', 'X', 'X')$$,
  '42501', null, 'non-admin cannot insert projects');
select throws_ok(
  $$insert into public.admin_profiles (id, display_name) values ('aaaaaaaa-0000-4000-8000-000000000002', 'Me')$$,
  '42501', null, 'non-admin cannot make themselves an admin');
select results_eq(
  $$with u as (update public.site_settings set site_title = 'Hacked' returning 1) select count(*)::int from u$$,
  array[0], 'non-admin updates no settings');
select throws_ok(
  $$select public.reorder_sections((select array_agg(id) from public.site_sections))$$,
  '42501', 'forbidden', 'non-admin cannot reorder sections');

select * from finish();
rollback;
