create extension if not exists pgcrypto;

create table if not exists public.site_content (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_content (id, content)
values ('main', '{}'::jsonb)
on conflict (id) do nothing;

create table if not exists public.form_submissions (
  id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('visit', 'prayer')),
  payload jsonb not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists public.site_admins (
  id text primary key,
  secret_hash text not null
);

insert into public.site_admins (id, secret_hash)
values ('default', crypt('REPLACE_WITH_ADMIN_SESSION_SECRET', gen_salt('bf')))
on conflict (id) do update set secret_hash = excluded.secret_hash;

create or replace function public.current_admin_secret()
returns text
language sql
stable
set search_path = public
as $$
  select coalesce(current_setting('request.headers', true)::jsonb ->> 'x-admin-secret', '');
$$;

create or replace function public.verify_admin_secret(input_secret text)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1
    from public.site_admins
    where id = 'default'
      and input_secret is not null
      and crypt(input_secret, secret_hash) = secret_hash
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
before update on public.site_content
for each row execute function public.set_updated_at();

alter table public.site_content enable row level security;
alter table public.form_submissions enable row level security;
alter table public.site_admins enable row level security;

drop policy if exists "Public can read site content" on public.site_content;
create policy "Public can read site content"
on public.site_content for select
to anon, authenticated
using (true);

drop policy if exists "Admin can insert site content" on public.site_content;
create policy "Admin can insert site content"
on public.site_content for insert
to anon, authenticated
with check (public.verify_admin_secret(public.current_admin_secret()));

drop policy if exists "Admin can update site content" on public.site_content;
create policy "Admin can update site content"
on public.site_content for update
to anon, authenticated
using (public.verify_admin_secret(public.current_admin_secret()))
with check (public.verify_admin_secret(public.current_admin_secret()));

drop policy if exists "Admin can delete site content" on public.site_content;
create policy "Admin can delete site content"
on public.site_content for delete
to anon, authenticated
using (public.verify_admin_secret(public.current_admin_secret()));

drop policy if exists "Public can submit forms" on public.form_submissions;
create policy "Public can submit forms"
on public.form_submissions for insert
to anon, authenticated
with check (true);

drop policy if exists "Admin can read form submissions" on public.form_submissions;
create policy "Admin can read form submissions"
on public.form_submissions for select
to anon, authenticated
using (public.verify_admin_secret(public.current_admin_secret()));

drop policy if exists "Admin can delete form submissions" on public.form_submissions;
create policy "Admin can delete form submissions"
on public.form_submissions for delete
to anon, authenticated
using (public.verify_admin_secret(public.current_admin_secret()));

revoke all on public.site_admins from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.site_content to anon, authenticated;
grant select, insert, delete on public.form_submissions to anon, authenticated;
grant execute on function public.current_admin_secret() to anon, authenticated;
grant execute on function public.verify_admin_secret(text) to anon, authenticated;
