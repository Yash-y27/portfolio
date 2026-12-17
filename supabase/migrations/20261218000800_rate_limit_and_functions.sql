-- Contact form: validated, rate-limited insert, callable by the public API roles.
-- Limits: 5 messages per hashed IP per 10 minutes, 20 per day, and a global cap of
-- 100 per hour so that callers who rotate ip_hash values cannot flood the inbox.
create or replace function public.submit_contact_message(
  p_name    text,
  p_email   text,
  p_subject text,
  p_message text,
  p_ip_hash text
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_window_10m timestamptz := date_bin('10 minutes', now(), timestamptz '2000-01-01');
  v_window_day timestamptz := date_trunc('day', now());
  v_hits_10m   integer;
  v_hits_day   integer;
  v_global     integer;
  v_id         uuid;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  -- Old windows are cleaned up on the way in.
  delete from public.contact_rate_limits where window_start < now() - interval '2 days';

  insert into public.contact_rate_limits as r (ip_hash, window_start, hits)
  values (p_ip_hash, v_window_10m, 1)
  on conflict (ip_hash, window_start) do update set hits = r.hits + 1
  returning hits into v_hits_10m;

  select coalesce(sum(hits), 0) into v_hits_day
  from public.contact_rate_limits
  where ip_hash = p_ip_hash and window_start >= v_window_day;

  select count(*) into v_global
  from public.contact_messages
  where created_at > now() - interval '1 hour';

  if v_hits_10m > 5 or v_hits_day > 20 or v_global >= 100 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.contact_messages (name, email, subject, message, ip_hash)
  values (btrim(p_name), lower(btrim(p_email)), nullif(btrim(p_subject), ''), btrim(p_message), p_ip_hash)
  returning id into v_id;

  return v_id;
exception
  when check_violation or not_null_violation then
    raise exception 'invalid_input' using errcode = '22023';
end;
$$;
revoke execute on function public.submit_contact_message(text, text, text, text, text) from public;
grant execute on function public.submit_contact_message(text, text, text, text, text)
  to anon, authenticated, service_role;

-- Section reorder: rewrites display_order for the given ids in one statement.
-- SECURITY INVOKER, so RLS still decides; non-admins update zero rows and get an error.
create or replace function public.reorder_sections(p_ids uuid[])
returns void
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  v_updated integer;
begin
  if not (select public.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_ids is null or cardinality(p_ids) = 0
     or cardinality(p_ids) <> (select count(distinct x) from unnest(p_ids) as x) then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  update public.site_sections s
  set display_order = o.ord - 1
  from unnest(p_ids) with ordinality as o(id, ord)
  where s.id = o.id;
  get diagnostics v_updated = row_count;

  if v_updated <> cardinality(p_ids) or v_updated <> (select count(*) from public.site_sections) then
    raise exception 'invalid_input' using errcode = '22023';
  end if;
end;
$$;
revoke execute on function public.reorder_sections(uuid[]) from public;
grant execute on function public.reorder_sections(uuid[]) to authenticated, service_role;
