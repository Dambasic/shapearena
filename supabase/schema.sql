-- Shape Arena Women's Fitness Club — Supabase Schema & Storage Setup
-- Run this once inside your Supabase Project -> SQL Editor.

-- 1. Live site & Admin Studio configuration table
create table if not exists public.site_configs (
  id text primary key,
  config jsonb not null,
  updated_at timestamptz not null default now()
);

-- Enable Row Level Security (writes happen server-side via SUPABASE_SERVICE_ROLE_KEY)
alter table public.site_configs enable row level security;

-- Grant Postgres table privileges to Supabase API roles
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.site_configs to anon, authenticated;
grant all privileges on table public.site_configs to service_role;

drop policy if exists "Public can read site_configs" on public.site_configs;
create policy "Public can read site_configs"
  on public.site_configs
  for select
  using (true);

-- 2. Public Storage bucket for uploaded studio, facility, and achievement photos
insert into storage.buckets (id, name, public)
values ('shape-arena-media', 'shape-arena-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view shape-arena-media" on storage.objects;
create policy "Public can view shape-arena-media"
  on storage.objects
  for select
  using (bucket_id = 'shape-arena-media');
