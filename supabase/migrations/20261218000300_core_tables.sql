-- Owner identity, site-wide settings and the section configuration.

create table public.admin_profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 120),
  role         public.admin_role not null default 'owner',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
comment on table public.admin_profiles is
  'Users allowed into /admin. Rows are inserted only from the SQL editor or the create-admin script.';

-- True when the caller is a row in admin_profiles. SECURITY DEFINER so that
-- RLS on admin_profiles does not hide the row from the check itself.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_profiles where id = (select auth.uid())
  );
$$;
revoke execute on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

create table public.profiles (
  id                  uuid primary key default gen_random_uuid(),
  singleton           boolean not null default true unique check (singleton),
  admin_id            uuid references public.admin_profiles (id) on delete set null,
  full_name           text not null check (char_length(full_name) between 1 and 120),
  headline            text not null check (char_length(headline) between 1 and 160),
  tagline             text check (char_length(tagline) <= 300),
  bio                 text check (char_length(bio) <= 5000),
  location            text check (char_length(location) <= 120),
  public_email        text check (public_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  avatar_path         text check (char_length(avatar_path) <= 500),
  resume_path         text check (char_length(resume_path) <= 500),
  availability_status text check (char_length(availability_status) <= 120),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
comment on table public.profiles is 'Single row: the public identity shown on the portfolio.';

create table public.site_settings (
  id              uuid primary key default gen_random_uuid(),
  singleton       boolean not null default true unique check (singleton),
  site_title      text not null check (char_length(site_title) between 1 and 120),
  site_description text not null check (char_length(site_description) between 1 and 300),
  og_image_path   text check (char_length(og_image_path) <= 500),
  contact_email   text check (contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  nav_cta_label   text check (char_length(nav_cta_label) <= 40),
  nav_cta_href    text check (char_length(nav_cta_href) <= 500),
  footer_text     text check (char_length(footer_text) <= 300),
  social_links    jsonb not null default '[]'::jsonb check (jsonb_typeof(social_links) = 'array'),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
comment on table public.site_settings is 'Single row: site-wide metadata, navigation and footer.';

create table public.site_sections (
  id            uuid primary key default gen_random_uuid(),
  key           text not null unique check (key ~ '^[a-z][a-z0-9_]{1,40}$'),
  display_name  text not null check (char_length(display_name) between 1 and 80),
  is_enabled    boolean not null default true,
  display_order integer not null check (display_order >= 0),
  heading       text check (char_length(heading) <= 120),
  subheading    text check (char_length(subheading) <= 300),
  config        jsonb not null default '{}'::jsonb check (jsonb_typeof(config) = 'object'),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- Deferred so a reorder can swap positions inside one transaction.
  constraint site_sections_display_order_key unique (display_order) deferrable initially deferred
);
comment on table public.site_sections is
  'Which homepage sections render, and in what order. key must match a code registry entry.';
