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
  '[{"label":"LinkedIn","url":"https://www.linkedin.com/"},{"label":"GitHub","url":"https://github.com/"},{"label":"Instagram","url":"https://www.instagram.com/"},{"label":"Facebook","url":"https://www.facebook.com/"},{"label":"X","url":"https://x.com/"}]'
);

insert into public.site_sections (key, display_name, is_enabled, display_order, heading, subheading) values
  ('hero',           'Hero',           true, 0, null, null),
  ('projects',       'Projects',       true, 1, 'Selected projects', 'Things I have designed and built.'),
  ('experience',     'Experience',     true, 2, 'Experience', 'Where I have worked.'),
  ('education',      'Education',      true, 3, 'Education', null),
  ('skills',         'Skills',         true, 4, 'Skills', 'Tools and technologies I use.'),
  ('certifications', 'Certifications', true, 5, 'Certifications', 'Courses and credentials I have earned.'),
  ('services',       'Services',       true, 6, 'What I can help with', null),
  ('testimonials',   'Testimonials',   true, 7, 'Kind words', 'From people I have worked with.'),
  ('contact',        'Contact',        true, 8, 'Get in touch', 'Have a project in mind? Send a message.');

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

-- Richer sample content so the layout can be reviewed locally.
update public.site_sections
set config = '{"highlights":[{"value":"4+","label":"Years building"},{"value":"20+","label":"Projects shipped"}],"primaryCta":{"label":"See my work","href":"#projects"}}'
where key = 'hero';

insert into public.skills (category_id, name, slug, icon, proficiency, status, published_at, display_order) values
  ('10000000-0000-4000-8000-000000000001', 'Next.js',      'nextjs',      'layers',   5, 'published', now(), 2),
  ('10000000-0000-4000-8000-000000000001', 'Tailwind CSS', 'tailwind',    'palette',  5, 'published', now(), 3),
  ('10000000-0000-4000-8000-000000000002', 'Node.js',      'nodejs',      'server',   4, 'published', now(), 1),
  ('10000000-0000-4000-8000-000000000002', 'Supabase',     'supabase',    'database', 4, 'published', now(), 2),
  ('10000000-0000-4000-8000-000000000003', 'Git',          'git',         'git',      5, 'published', now(), 1),
  ('10000000-0000-4000-8000-000000000003', 'Playwright',   'playwright',  'test',     4, 'published', now(), 2);

insert into public.projects (slug, title, summary, is_featured, start_date, end_date, status, published_at, display_order) values
  ('analytics-dashboard', 'Analytics dashboard', 'Real-time metrics for a small SaaS team, built with server components.', false, '2025-03-01', '2025-07-31', 'published', now(), 2),
  ('booking-app', 'Booking app', 'Appointment booking with reminders and calendar sync.', false, '2024-09-01', '2025-01-31', 'published', now(), 3);

insert into public.education (institution, degree, field_of_study, start_date, end_date, grade, status, published_at, display_order) values
  ('Sample College', 'Higher Secondary Certificate', 'Science', '2017-06-01', '2019-05-31', '92%', 'published', now(), 1);

insert into public.certifications (name, issuer, issue_date, expiry_date, credential_id, credential_url, status, published_at, display_order) values
  ('Sample Cloud Practitioner', 'Sample Cloud Academy', '2025-04-10', '2028-04-10', 'ABC-123', 'https://example.com/credential/abc-123', 'published', now(), 0),
  ('Sample Frontend Developer Certificate', 'Sample Learning Platform', '2024-11-02', null, null, 'https://example.com/credential/frontend', 'published', now(), 1),
  ('Sample Database Fundamentals', 'Sample University Online', '2024-06-20', null, 'DB-42', null, 'published', now(), 2),
  ('Draft certificate', 'Hidden Issuer', '2026-01-01', null, null, null, 'draft', null, 3);


-- Experience, services and testimonials (sample content; one draft each that must stay hidden).
insert into public.experience
  (company, role, employment_type, location, start_date, end_date, is_current, description, status, display_order) values
  ('Sample Studio', 'Full-Stack Developer', 'full_time', 'Remote', '2023-06-01', null, true,
   'Build and ship customer-facing features with Next.js and Postgres.
Lead code reviews and improve test coverage.', 'published', 0),
  ('Sample Agency', 'Frontend Developer', 'contract', 'Your City', '2021-01-01', '2023-05-01', false,
   'Built accessible marketing sites and design systems.', 'published', 1),
  ('Draft Company', 'Draft role', 'internship', null, '2020-01-01', '2020-06-01', false, null, 'draft', 2);

insert into public.services (title, slug, description, icon, status, display_order) values
  ('Web applications', 'web-applications', 'Full-stack apps with modern frameworks, from idea to launch.', 'code', 'published', 0),
  ('Design systems', 'design-systems', 'Reusable, accessible components that keep products consistent.', 'palette', 'published', 1),
  ('Performance reviews', 'performance-reviews', 'Find and fix what slows your site down.', 'chart', 'published', 2),
  ('Draft service', 'draft-service', 'Not ready yet.', null, 'draft', 3);

insert into public.testimonials (author_name, author_role, author_company, quote, rating, status, display_order) values
  ('Sample Client', 'Product Manager', 'Sample Co', 'Clear communication and a polished result, delivered on time.', 5, 'published', 0),
  ('Sample Colleague', 'Designer', 'Sample Studio', 'A thoughtful engineer who cares about the details.', null, 'published', 1),
  ('Draft Person', null, null, 'Draft testimonial.', null, 'draft', 2);
