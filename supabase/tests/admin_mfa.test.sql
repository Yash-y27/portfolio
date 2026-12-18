-- With a verified authenticator factor, only second-step (aal2) sessions are admin.
begin;
select plan(6);

insert into auth.users (id, email, aud, role) values
  ('eeeeeeee-0000-4000-8000-000000000001', 'mfa-owner@test.local', 'authenticated', 'authenticated');
insert into public.admin_profiles (id, display_name) values ('eeeeeeee-0000-4000-8000-000000000001', 'Owner');

set local role authenticated;
select set_config('request.jwt.claims',
  '{"sub":"eeeeeeee-0000-4000-8000-000000000001","role":"authenticated","aal":"aal1"}', true);
select is(public.admin_session_state(), 'ok', 'without a factor, a password session is enough');

reset role;
insert into auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret)
values ('eeeeeeee-1000-4000-8000-000000000001', 'eeeeeeee-0000-4000-8000-000000000001', 'app', 'totp', 'verified', now(), now(), 'JBSWY3DPEHPK3PXP');
set local role authenticated;

select is(public.admin_session_state(), 'mfa_required', 'with a factor, a password-only session needs the second step');
select ok(not public.is_admin(), 'is_admin() is false until then');
select throws_ok(
  $$insert into public.services (title, slug, description) values ('X', 'mfa-x', 'D')$$,
  '42501', null, 'writes are refused by RLS until then');

select set_config('request.jwt.claims',
  '{"sub":"eeeeeeee-0000-4000-8000-000000000001","role":"authenticated","aal":"aal2"}', true);
select is(public.admin_session_state(), 'ok', 'a second-step session is admin');
select lives_ok(
  $$insert into public.services (title, slug, description) values ('X', 'mfa-x', 'D')$$,
  'and can write');

select * from finish();
rollback;
