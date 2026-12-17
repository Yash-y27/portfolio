-- Contact submissions go through a validated, rate-limited function; storage writes are admin-only.
begin;
select plan(10);

insert into auth.users (id, email, aud, role) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'owner@test.local', 'authenticated', 'authenticated'),
  ('aaaaaaaa-0000-4000-8000-000000000002', 'visitor@test.local', 'authenticated', 'authenticated');
insert into public.admin_profiles (id, display_name) values ('aaaaaaaa-0000-4000-8000-000000000001', 'Owner');

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select lives_ok(
  $$select public.submit_contact_message('Ada', 'ada@example.com', 'Hi', 'I would like to talk.', repeat('c', 64))$$,
  'anon submits a valid message');
select throws_ok(
  $$select public.submit_contact_message('Ada', 'not-an-email', null, 'I would like to talk.', repeat('c', 64))$$,
  '22023', 'invalid_input', 'an invalid email is rejected');
select throws_ok(
  $$select public.submit_contact_message('Ada', 'ada@example.com', null, 'short', repeat('c', 64))$$,
  '22023', 'invalid_input', 'a too-short message is rejected');
select throws_ok(
  $$select public.submit_contact_message('Ada', 'ada@example.com', null, 'I would like to talk.', 'not-a-hash')$$,
  '22023', 'invalid_input', 'a malformed ip hash is rejected');

select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number two.', repeat('d', 64));
select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number three.', repeat('d', 64));
select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number four.', repeat('d', 64));
select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number five.', repeat('d', 64));
select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number six.', repeat('d', 64));
select throws_ok(
  $$select public.submit_contact_message('Ada', 'ada@example.com', null, 'Message number seven.', repeat('d', 64))$$,
  'P0001', 'rate_limited', 'the 6th message from one IP in 10 minutes is blocked');
select lives_ok(
  $$select public.submit_contact_message('Bob', 'bob@example.com', null, 'A different sender.', repeat('e', 64))$$,
  'another IP is not affected');

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'anon.png')$$,
  '42501', null, 'anon cannot upload files');

reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000002","role":"authenticated"}', true);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('media', 'visitor.png')$$,
  '42501', null, 'a non-admin cannot upload files');

reset role;
set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"aaaaaaaa-0000-4000-8000-000000000001","role":"authenticated"}', true);
select lives_ok(
  $$insert into storage.objects (bucket_id, name, owner_id) values ('media', 'projects/cover.png', 'aaaaaaaa-0000-4000-8000-000000000001')$$,
  'the admin uploads to media');
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('other-bucket', 'x.png')$$,
  null, null, 'the admin cannot write outside the portfolio buckets');

select * from finish();
rollback;
