-- published_at follows status automatically on every publishable table.
begin;
select plan(5);

insert into public.services (id, title, slug, description, status)
values ('bbbbbbbb-0000-4000-8000-000000000001', 'Svc', 'svc-published-at', 'A service.', 'draft');
select is((select published_at from public.services where slug = 'svc-published-at'), null,
  'a draft has no published_at');

update public.services set status = 'published' where slug = 'svc-published-at';
select isnt((select published_at from public.services where slug = 'svc-published-at'), null,
  'publishing stamps published_at');

update public.services set published_at = '2020-01-01T00:00:00Z' where slug = 'svc-published-at';
update public.services set title = 'Renamed' where slug = 'svc-published-at';
select is((select published_at from public.services where slug = 'svc-published-at'),
  '2020-01-01T00:00:00Z'::timestamptz, 'editing other fields keeps the original publish time');

update public.services set status = 'draft' where slug = 'svc-published-at';
select is((select published_at from public.services where slug = 'svc-published-at'), null,
  'unpublishing clears published_at');

insert into public.testimonials (author_name, quote, status) values ('Ann', 'Great work.', 'published');
select isnt((select published_at from public.testimonials where author_name = 'Ann'), null,
  'inserting as published stamps published_at');

select * from finish();
rollback;
