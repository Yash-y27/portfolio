-- Failed admin sign-ins per hashed visitor IP, used to slow down password guessing.
-- Supabase Auth also rate-limits, but on Vercel every sign-in reaches Auth from the
-- server's address, so this per-visitor limit is the one that tells attackers apart.
create table public.login_attempts (
  ip_hash      text not null check (char_length(ip_hash) = 64),
  window_start timestamptz not null,
  failures     integer not null default 0 check (failures >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  primary key (ip_hash, window_start)
);
alter table public.login_attempts enable row level security;
-- No policies: the table is reachable only through the functions below.

create trigger login_attempts_set_updated_at before update on public.login_attempts
  for each row execute function public.set_updated_at();

/** True when this visitor has fewer than 5 failed sign-ins in the last 15 minutes. */
create or replace function public.login_allowed(p_ip_hash text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(sum(failures), 0) < 5
  from public.login_attempts
  where ip_hash = p_ip_hash and window_start > now() - interval '15 minutes';
$$;

create or replace function public.record_login_failure(p_ip_hash text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
  insert into public.login_attempts (ip_hash, window_start, failures)
  values (p_ip_hash, date_trunc('minute', now()), 1)
  on conflict (ip_hash, window_start) do update set failures = public.login_attempts.failures + 1;
  -- Keep the table small.
  delete from public.login_attempts where window_start < now() - interval '1 day';
end;
$$;

revoke execute on function public.login_allowed(text) from public;
revoke execute on function public.record_login_failure(text) from public;
grant execute on function public.login_allowed(text) to anon, authenticated, service_role;
grant execute on function public.record_login_failure(text) to anon, authenticated, service_role;

/** After a successful admin sign-in, forget that visitor's failures. Admin-only. */
create or replace function public.clear_login_failures(p_ip_hash text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  delete from public.login_attempts where ip_hash = p_ip_hash;
end;
$$;
revoke execute on function public.clear_login_failures(text) from public;
grant execute on function public.clear_login_failures(text) to authenticated, service_role;
