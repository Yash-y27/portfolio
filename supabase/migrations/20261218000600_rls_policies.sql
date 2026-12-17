-- Row Level Security. Postgres is the final authority on who reads and writes what:
--   anon / non-admin users: read published (or enabled / public) rows only, write nothing.
--   admins (rows in admin_profiles): full access.
-- is_admin() and auth.uid() are wrapped in (select ...) so they run once per query.

alter table public.admin_profiles      enable row level security;
alter table public.profiles            enable row level security;
alter table public.site_settings       enable row level security;
alter table public.site_sections       enable row level security;
alter table public.skill_categories    enable row level security;
alter table public.skills              enable row level security;
alter table public.projects            enable row level security;
alter table public.project_skills      enable row level security;
alter table public.education           enable row level security;
alter table public.experience          enable row level security;
alter table public.services            enable row level security;
alter table public.certifications      enable row level security;
alter table public.testimonials        enable row level security;
alter table public.contact_messages    enable row level security;
alter table public.contact_rate_limits enable row level security;

-- admin_profiles: an admin may read their own row. No insert, update or delete
-- policies: rows are created from the SQL editor or with the secret key only.
create policy "admins read own admin profile" on public.admin_profiles
  for select to authenticated
  using (id = (select auth.uid()));

-- Publishable content: anyone reads published rows; admins read and write everything.
do $$
declare
  t text;
begin
  foreach t in array array[
    'skills', 'projects', 'education', 'experience',
    'services', 'certifications', 'testimonials'
  ]
  loop
    execute format(
      'create policy "public reads published %1$s" on public.%1$I
         for select to anon, authenticated
         using (status = ''published'' or (select public.is_admin()))', t);
    execute format(
      'create policy "admin inserts %1$s" on public.%1$I
         for insert to authenticated
         with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin updates %1$s" on public.%1$I
         for update to authenticated
         using ((select public.is_admin()))
         with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin deletes %1$s" on public.%1$I
         for delete to authenticated
         using ((select public.is_admin()))', t);
  end loop;
end;
$$;

-- Public, non-draft tables: anyone reads all rows; admins write.
do $$
declare
  t text;
begin
  foreach t in array array['profiles', 'site_settings', 'skill_categories']
  loop
    execute format(
      'create policy "public reads %1$s" on public.%1$I
         for select to anon, authenticated
         using (true)', t);
    execute format(
      'create policy "admin inserts %1$s" on public.%1$I
         for insert to authenticated
         with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin updates %1$s" on public.%1$I
         for update to authenticated
         using ((select public.is_admin()))
         with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin deletes %1$s" on public.%1$I
         for delete to authenticated
         using ((select public.is_admin()))', t);
  end loop;
end;
$$;

-- site_sections: the public sees enabled sections only.
create policy "public reads enabled sections" on public.site_sections
  for select to anon, authenticated
  using (is_enabled or (select public.is_admin()));
create policy "admin inserts sections" on public.site_sections
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin updates sections" on public.site_sections
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes sections" on public.site_sections
  for delete to authenticated using ((select public.is_admin()));

-- project_skills: visible when both the project and the skill are published.
create policy "public reads published project skills" on public.project_skills
  for select to anon, authenticated
  using (
    (select public.is_admin())
    or (
      exists (select 1 from public.projects p where p.id = project_id and p.status = 'published')
      and exists (select 1 from public.skills s where s.id = skill_id and s.status = 'published')
    )
  );
create policy "admin inserts project skills" on public.project_skills
  for insert to authenticated with check ((select public.is_admin()));
create policy "admin updates project skills" on public.project_skills
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes project skills" on public.project_skills
  for delete to authenticated using ((select public.is_admin()));

-- contact_messages: admins only. The public writes through submit_contact_message().
create policy "admin reads messages" on public.contact_messages
  for select to authenticated using ((select public.is_admin()));
create policy "admin updates messages" on public.contact_messages
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin deletes messages" on public.contact_messages
  for delete to authenticated using ((select public.is_admin()));

-- contact_rate_limits: no policies, and no table privileges for API roles.
revoke all on public.contact_rate_limits from anon, authenticated;
