-- Keeps published_at in step with status, so the admin never has to set it by hand.
-- First publish stamps the time; moving back to draft clears it.
create or replace function public.sync_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' then
    if tg_op = 'INSERT' or old.status is distinct from 'published' or new.published_at is null then
      new.published_at := coalesce(new.published_at, now());
    end if;
  else
    new.published_at := null;
  end if;
  return new;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'skills', 'projects', 'education', 'experience', 'services', 'certifications', 'testimonials'
  ]
  loop
    execute format(
      'create trigger %I before insert or update of status, published_at on public.%I '
      'for each row execute function public.sync_published_at()',
      t || '_sync_published_at', t
    );
  end loop;
end;
$$;

-- Replaces a project's skills in one transaction, keeping the order given.
create or replace function public.set_project_skills(p_project_id uuid, p_skill_ids uuid[])
returns void
language plpgsql
volatile
security invoker
set search_path = ''
as $$
begin
  if not (select public.is_admin()) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_skill_ids is null
     or cardinality(p_skill_ids) <> (select count(distinct x) from unnest(p_skill_ids) as x) then
    raise exception 'invalid_input' using errcode = '22023';
  end if;

  delete from public.project_skills where project_id = p_project_id;
  insert into public.project_skills (project_id, skill_id, display_order)
  select p_project_id, s.id, o.ord - 1
  from unnest(p_skill_ids) with ordinality as o(id, ord)
  join public.skills s on s.id = o.id;
end;
$$;
revoke execute on function public.set_project_skills(uuid, uuid[]) from public;
grant execute on function public.set_project_skills(uuid, uuid[]) to authenticated, service_role;
