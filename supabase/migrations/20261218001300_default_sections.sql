-- The homepage layout is structure, not sample content, so production needs it too
-- (seed.sql never runs there). Only fills an empty table; the owner can rename,
-- reorder, hide or remove any section afterwards from the admin dashboard.
insert into public.site_sections (key, display_name, is_enabled, display_order, heading, subheading)
select key, display_name, true, display_order, heading, subheading
from (values
  ('hero',           'Hero',           0, null,                   null),
  ('projects',       'Projects',       1, 'Selected projects',    'Things I have designed and built.'),
  ('experience',     'Experience',     2, 'Experience',           'Where I have worked.'),
  ('education',      'Education',      3, 'Education',            null),
  ('skills',         'Skills',         4, 'Skills',               'Tools and technologies I use.'),
  ('certifications', 'Certifications', 5, 'Certifications',       'Courses and credentials I have earned.'),
  ('services',       'Services',       6, 'What I can help with', null),
  ('testimonials',   'Testimonials',   7, 'Kind words',           'From people I have worked with.'),
  ('contact',        'Contact',        8, 'Get in touch',         'Have a project in mind? Send a message.')
) as d (key, display_name, display_order, heading, subheading)
where not exists (select 1 from public.site_sections);
