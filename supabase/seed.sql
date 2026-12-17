-- Local development sample content. Never run against production.
-- Placeholder text only: real content is entered from /admin.

insert into public.profiles (full_name, headline, tagline, bio, location, public_email, availability_status)
values (
  'Your Name',
  'Full-Stack Developer',
  'I build fast, accessible web applications.',
  'Replace this sample bio from the admin dashboard.',
  'Your City',
  'hello@example.com',
  'Open to new opportunities'
);

insert into public.site_settings (site_title, site_description, contact_email, nav_cta_label, nav_cta_href, footer_text, social_links)
values (
  'Your Name | Portfolio',
  'Personal portfolio: projects, skills, education and contact.',
  'hello@example.com',
  'Contact me',
  '#contact',
  'Built with Next.js and Supabase.',
  '[{"label":"GitHub","url":"https://github.com/"},{"label":"LinkedIn","url":"https://www.linkedin.com/"}]'
);

insert into public.site_sections (key, display_name, is_enabled, display_order, heading, subheading) values
  ('hero',      'Hero',      true, 0, null, null),
  ('projects',  'Projects',  true, 1, 'Selected projects', 'Things I have designed and built.'),
  ('education', 'Education', true, 2, 'Education', null),
  ('skills',    'Skills',    true, 3, 'Skills', 'Tools and technologies I use.'),
  ('contact',   'Contact',   true, 4, 'Get in touch', 'Have a project in mind? Send a message.');

insert into public.skill_categories (id, name, slug, display_order) values
  ('10000000-0000-4000-8000-000000000001', 'Frontend', 'frontend', 0),
  ('10000000-0000-4000-8000-000000000002', 'Backend',  'backend',  1),
  ('10000000-0000-4000-8000-000000000003', 'Tools',    'tools',    2);

insert into public.skills (id, category_id, name, slug, icon, proficiency, status, published_at, display_order) values
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'TypeScript', 'typescript', 'code', 5, 'published', now(), 0),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000001', 'React',      'react',      'atom', 5, 'published', now(), 1),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000002', 'PostgreSQL', 'postgresql', 'database', 4, 'published', now(), 0),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000003', 'Docker',     'docker',     'container', 3, 'draft', null, 0);

insert into public.projects (id, slug, title, summary, description, repo_url, is_featured, start_date, status, published_at, display_order) values
  ('30000000-0000-4000-8000-000000000001', 'sample-project', 'Sample project',
   'A published sample project shown on the homepage.',
   'Replace this description from the admin dashboard.',
   'https://github.com/', true, '2026-01-01', 'published', now(), 0),
  ('30000000-0000-4000-8000-000000000002', 'draft-project', 'Draft project',
   'A draft that must never appear on the public site.', null,
   null, false, null, 'draft', null, 1);

insert into public.project_skills (project_id, skill_id, display_order) values
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 0),
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003', 1),
  ('30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000004', 2);

insert into public.education (institution, degree, field_of_study, start_date, end_date, status, published_at, display_order) values
  ('Sample University', 'Bachelor of Technology', 'Computer Science', '2019-08-01', '2023-05-31', 'published', now(), 0);
