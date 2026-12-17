-- Foreign-key and read-path indexes.
create index skills_category_id_idx on public.skills (category_id);
create index project_skills_skill_id_idx on public.project_skills (skill_id);

-- Public reads: published rows in display order.
create index skills_published_order_idx on public.skills (display_order) where status = 'published';
create index projects_published_order_idx on public.projects (is_featured desc, display_order) where status = 'published';
create index education_published_order_idx on public.education (display_order) where status = 'published';
create index experience_published_order_idx on public.experience (display_order) where status = 'published';
create index services_published_order_idx on public.services (display_order) where status = 'published';
create index certifications_published_order_idx on public.certifications (display_order) where status = 'published';
create index testimonials_published_order_idx on public.testimonials (display_order) where status = 'published';

-- Admin inbox.
create index contact_messages_status_created_idx on public.contact_messages (status, created_at desc);

-- updated_at triggers for every table.
do $$
declare
  t text;
begin
  foreach t in array array[
    'admin_profiles', 'profiles', 'site_settings', 'site_sections',
    'skill_categories', 'skills', 'projects', 'project_skills',
    'education', 'experience', 'services', 'certifications', 'testimonials',
    'contact_messages', 'contact_rate_limits'
  ]
  loop
    execute format(
      'create trigger %I before update on public.%I for each row execute function public.set_updated_at()',
      t || '_set_updated_at', t
    );
  end loop;
end;
$$;
