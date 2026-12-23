alter table public.profiles
  add column if not exists username text,
  add column if not exists bio text,
  add column if not exists location text,
  add column if not exists website_url text,
  add column if not exists github_url text,
  add column if not exists linkedin_url text;

create unique index if not exists profiles_username_lower_uidx
  on public.profiles (lower(username)) where username is not null;

create table if not exists public.profile_connections (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint profile_connections_pk primary key (follower_id, following_id),
  constraint profile_connections_no_self check (follower_id <> following_id)
);

create index if not exists profile_connections_following_idx
  on public.profile_connections (following_id, created_at desc);
create index if not exists profile_connections_follower_idx
  on public.profile_connections (follower_id, created_at desc);

alter table public.profile_connections enable row level security;
revoke all on public.profile_connections from anon, authenticated;
grant all on public.profile_connections to service_role;

create policy "No direct client access to profile connections"
  on public.profile_connections
  for all
  to anon, authenticated
  using (false)
  with check (false);
