-- The owner (a row in admin_profiles) can read drafts and write every content table.
begin;
select plan(13);

insert into auth.users (id, email, aud, role)
values ('aaaaaaaa-0000-4000-8000-000000000001', 'owner@test.local', 'authenticated', 'authenticated');
insert into public.admin_profiles (id, display_name)
values ('aaaaaaaa-0000-4000-8000-000000000001', 'Owner');
insert into public.contact_messages (name, email, message, ip_hash)
values ('Visitor', 'visitor@example.com', 'Hello, I like your work.', repeat('b', 64));

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);

select is((select public.is_admin()), true, 'the owner is an admin');
select is((select count(*)::int from public.skills), 4, 'admin sees draft skills too');
select is((select count(*)::int from public.projects), 2, 'admin sees draft projects too');
select is((select count(*)::int from public.contact_messages), 1, 'admin reads contact messages');
select is((select count(*)::int from public.admin_profiles), 1, 'admin reads own admin profile');

select lives_ok(
  $$insert into public.skills (category_id, name, slug, status) values ('10000000-0000-4000-8000-000000000002', 'Node.js', 'nodejs', 'published')$$,
  'admin inserts a skill');
select results_eq(
  $$with u as (update public.projects set status = 'published', published_at = now() where slug = 'draft-project' returning 1) select count(*)::int from u$$,
  array[1], 'admin publishes a draft project');
select results_eq(
  $$with d as (delete from public.skills where slug = 'docker' returning 1) select count(*)::int from d$$,
  array[1], 'admin deletes a skill');
select results_eq(
  $$with u as (update public.contact_messages set status = 'read', read_at = now() returning 1) select count(*)::int from u$$,
  array[1], 'admin marks a message read');
select throws_ok(
  $$insert into public.admin_profiles (id, display_name) values (gen_random_uuid(), 'Second admin')$$,
  '42501', null, 'even an admin cannot add admins through the API');

select lives_ok(
  $$select public.reorder_sections(array(select id from public.site_sections order by display_order desc))$$,
  'admin reverses the section order');
select is((select key from public.site_sections where display_order = 0), 'contact', 'reorder took effect');
select throws_ok(
  $$select public.reorder_sections(array(select id from public.site_sections limit 2))$$,
  '22023', 'invalid_input', 'a partial reorder is rejected');

select * from finish();
rollback;
