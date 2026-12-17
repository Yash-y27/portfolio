create type public.content_status as enum ('draft', 'published');
create type public.message_status as enum ('new', 'read', 'archived');
create type public.employment_type as enum (
  'full_time', 'part_time', 'contract', 'freelance', 'internship'
);
create type public.admin_role as enum ('owner');
