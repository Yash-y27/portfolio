-- Publishable portfolio content. Every table here shares:
--   status content_status, published_at, display_order, created_at, updated_at.

create table public.skill_categories (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (char_length(name) between 1 and 80),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  display_order integer not null default 0 check (display_order >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.skills (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid not null references public.skill_categories (id) on delete restrict,
  name          text not null check (char_length(name) between 1 and 80),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  icon          text check (char_length(icon) <= 120),
  proficiency   smallint check (proficiency between 1 and 5),
  status        public.content_status not null default 'draft',
  published_at  timestamptz,
  display_order integer not null default 0 check (display_order >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.projects (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null check (char_length(title) between 1 and 160),
  summary          text not null check (char_length(summary) between 1 and 300),
  description      text check (char_length(description) <= 20000),
  cover_image_path text check (char_length(cover_image_path) <= 500),
  repo_url         text check (repo_url ~ '^https://' and char_length(repo_url) <= 500),
  live_url         text check (live_url ~ '^https://' and char_length(live_url) <= 500),
  is_featured      boolean not null default false,
  start_date       date,
  end_date         date check (end_date is null or start_date is null or end_date >= start_date),
  status           public.content_status not null default 'draft',
  published_at     timestamptz,
  display_order    integer not null default 0 check (display_order >= 0),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.project_skills (
  project_id    uuid not null references public.projects (id) on delete cascade,
  skill_id      uuid not null references public.skills (id) on delete cascade,
  display_order integer not null default 0 check (display_order >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  primary key (project_id, skill_id)
);

create table public.education (
  id             uuid primary key default gen_random_uuid(),
  institution    text not null check (char_length(institution) between 1 and 160),
  degree         text not null check (char_length(degree) between 1 and 160),
  field_of_study text check (char_length(field_of_study) <= 160),
  location       text check (char_length(location) <= 120),
  start_date     date not null,
  end_date       date check (end_date is null or end_date >= start_date),
  is_current     boolean not null default false,
  grade          text check (char_length(grade) <= 60),
  description    text check (char_length(description) <= 5000),
  logo_path      text check (char_length(logo_path) <= 500),
  status         public.content_status not null default 'draft',
  published_at   timestamptz,
  display_order  integer not null default 0 check (display_order >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint education_current_has_no_end check (not (is_current and end_date is not null))
);

create table public.experience (
  id              uuid primary key default gen_random_uuid(),
  company         text not null check (char_length(company) between 1 and 160),
  role            text not null check (char_length(role) between 1 and 160),
  employment_type public.employment_type not null default 'full_time',
  location        text check (char_length(location) <= 120),
  start_date      date not null,
  end_date        date check (end_date is null or end_date >= start_date),
  is_current      boolean not null default false,
  description     text check (char_length(description) <= 5000),
  logo_path       text check (char_length(logo_path) <= 500),
  status          public.content_status not null default 'draft',
  published_at    timestamptz,
  display_order   integer not null default 0 check (display_order >= 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint experience_current_has_no_end check (not (is_current and end_date is not null))
);

create table public.services (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 120),
  slug          text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description   text not null check (char_length(description) between 1 and 2000),
  icon          text check (char_length(icon) <= 120),
  status        public.content_status not null default 'draft',
  published_at  timestamptz,
  display_order integer not null default 0 check (display_order >= 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table public.certifications (
  id             uuid primary key default gen_random_uuid(),
  name           text not null check (char_length(name) between 1 and 160),
  issuer         text not null check (char_length(issuer) between 1 and 160),
  issue_date     date not null,
  expiry_date    date check (expiry_date is null or expiry_date >= issue_date),
  credential_id  text check (char_length(credential_id) <= 120),
  credential_url text check (credential_url ~ '^https://' and char_length(credential_url) <= 500),
  image_path     text check (char_length(image_path) <= 500),
  document_path  text check (char_length(document_path) <= 500),
  status         public.content_status not null default 'draft',
  published_at   timestamptz,
  display_order  integer not null default 0 check (display_order >= 0),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.testimonials (
  id                 uuid primary key default gen_random_uuid(),
  author_name        text not null check (char_length(author_name) between 1 and 120),
  author_role        text check (char_length(author_role) <= 120),
  author_company     text check (char_length(author_company) <= 120),
  author_avatar_path text check (char_length(author_avatar_path) <= 500),
  quote              text not null check (char_length(quote) between 1 and 2000),
  rating             smallint check (rating between 1 and 5),
  status             public.content_status not null default 'draft',
  published_at       timestamptz,
  display_order      integer not null default 0 check (display_order >= 0),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create table public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  subject    text check (char_length(subject) <= 200),
  message    text not null check (char_length(message) between 10 and 5000),
  status     public.message_status not null default 'new',
  read_at    timestamptz,
  ip_hash    text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.contact_messages.ip_hash is 'Salted SHA-256 of the sender IP, hex. Never the raw IP.';

create table public.contact_rate_limits (
  ip_hash      text not null check (char_length(ip_hash) = 64),
  window_start timestamptz not null,
  hits         integer not null default 0 check (hits >= 0),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  primary key (ip_hash, window_start)
);
