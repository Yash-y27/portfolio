-- Two-step sign-in. Once the owner has a verified authenticator (TOTP) factor, a
-- session counts as admin only after the second step (JWT "aal" claim = aal2).
-- is_admin() is used by every RLS write policy, so this holds in the database
-- even if application code forgets to check.

create or replace function public.admin_session_state()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select auth.uid()) is null
      or not exists (select 1 from public.admin_profiles where id = (select auth.uid())) then 'not_admin'
    when coalesce((select auth.jwt()) ->> 'aal', 'aal1') <> 'aal2'
      and exists (
        select 1 from auth.mfa_factors f
        where f.user_id = (select auth.uid()) and f.status = 'verified'
      ) then 'mfa_required'
    else 'ok'
  end;
$$;
revoke execute on function public.admin_session_state() from public;
grant execute on function public.admin_session_state() to anon, authenticated, service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.admin_session_state() = 'ok';
$$;
