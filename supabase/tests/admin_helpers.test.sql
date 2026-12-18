-- set_project_skills is admin-only and replaces links atomically.
begin;
select plan(5);

insert into auth.users (id, email, aud, role) values
  ('cccccccc-0000-4000-8000-000000000001', 'owner2@test.local', 'authenticated', 'authenticated'),
  ('cccccccc-0000-4000-8000-000000000002', 'visitor2@test.local', 'authenticated', 'authenticated');
insert into public.admin_profiles (id, display_name) values ('cccccccc-0000-4000-8000-000000000001', 'Owner');

insert into public.skill_categories (id, name, slug) values ('cccccccc-1000-4000-8000-000000000001', 'Cat', 'cat-helpers');
insert into public.skills (id, category_id, name, slug) values
  ('cccccccc-2000-4000-8000-000000000001', 'cccccccc-1000-4000-8000-000000000001', 'A', 'a-helpers'),
  ('cccccccc-2000-4000-8000-000000000002', 'cccccccc-1000-4000-8000-000000000001', 'B', 'b-helpers');
insert into public.projects (id, slug, title, summary) values
  ('cccccccc-3000-4000-8000-000000000001', 'p-helpers', 'P', 'Summary');

set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000002","role":"authenticated"}', true);
select throws_ok(
  $$select public.set_project_skills('cccccccc-3000-4000-8000-000000000001', array['cccccccc-2000-4000-8000-000000000001']::uuid[])$$,
  '42501', 'forbidden', 'a non-admin cannot change project skills');

select set_config('request.jwt.claims', '{"sub":"cccccccc-0000-4000-8000-000000000001","role":"authenticated"}', true);
select lives_ok(
  $$select public.set_project_skills('cccccccc-3000-4000-8000-000000000001',
      array['cccccccc-2000-4000-8000-000000000002', 'cccccccc-2000-4000-8000-000000000001']::uuid[])$$,
  'the admin sets project skills');
select results_eq(
  $$select skill_id from public.project_skills where project_id = 'cccccccc-3000-4000-8000-000000000001' order by display_order$$,
  $$values ('cccccccc-2000-4000-8000-000000000002'::uuid), ('cccccccc-2000-4000-8000-000000000001'::uuid)$$,
  'links keep the order given');

select public.set_project_skills('cccccccc-3000-4000-8000-000000000001', array[]::uuid[]);
select is((select count(*)::int from public.project_skills where project_id = 'cccccccc-3000-4000-8000-000000000001'), 0,
  'an empty list removes every link');

select throws_ok(
  $$select public.set_project_skills('cccccccc-3000-4000-8000-000000000001',
      array['cccccccc-2000-4000-8000-000000000001', 'cccccccc-2000-4000-8000-000000000001']::uuid[])$$,
  '22023', 'invalid_input', 'duplicate ids are rejected');

select * from finish();
rollback;
