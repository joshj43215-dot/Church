-- Run this in Supabase SQL Editor

-- OTP codes (one-time codes)
create table if not exists public.otp_codes (
  email text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.otp_codes enable row level security;

-- Allowed emails (easy to manage in Supabase Table Editor, no redeploy needed)
create table if not exists public.allowed_gallery_emails (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.allowed_gallery_emails enable row level security;

-- Optional: add first allowed email
insert into public.allowed_gallery_emails (email)
values ('josh.j43215@gmail.com')
on conflict (email) do nothing;

-- No public policies: only service_role (used by server) should access these tables.
