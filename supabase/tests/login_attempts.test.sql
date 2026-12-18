-- Failed sign-ins are counted per hashed IP and cannot be read or edited directly.
begin;
select plan(8);

set local role anon;
select set_config('request.jwt.claims', '{"role":"anon"}', true);

select ok(public.login_allowed(repeat('a', 64)), 'a new visitor may sign in');
select public.record_login_failure(repeat('a', 64)) from generate_series(1, 4);
select ok(public.login_allowed(repeat('a', 64)), 'four failures still allow another try');
select public.record_login_failure(repeat('a', 64));
select ok(not public.login_allowed(repeat('a', 64)), 'five failures in 15 minutes block sign-in');
select ok(public.login_allowed(repeat('b', 64)), 'other visitors are not affected');
select throws_ok($$select public.record_login_failure('not-a-hash')$$, '22023', 'invalid_input', 'a malformed hash is rejected');
select throws_ok($$select * from public.login_attempts$$, '42501', null, 'the table itself is not readable');

select throws_ok($$select public.clear_login_failures(repeat('a', 64))$$, '42501', 'forbidden',
  'anonymous callers cannot clear failures');

reset role;
insert into auth.users (id, email, aud, role) values
  ('dddddddd-0000-4000-8000-000000000001', 'owner3@test.local', 'authenticated', 'authenticated');
insert into public.admin_profiles (id, display_name) values ('dddddddd-0000-4000-8000-000000000001', 'Owner');
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"dddddddd-0000-4000-8000-000000000001","role":"authenticated"}', true);
select public.clear_login_failures(repeat('a', 64));
select ok(public.login_allowed(repeat('a', 64)), 'an admin sign-in clears that visitor''s failures');

select * from finish();
rollback;
