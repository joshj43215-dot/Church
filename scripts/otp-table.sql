-- Run this in Supabase SQL Editor
create table if not exists public.otp_codes (
  email text primary key,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.otp_codes enable row level security;

-- No public policies: only service_role (used by server) should access this table.
