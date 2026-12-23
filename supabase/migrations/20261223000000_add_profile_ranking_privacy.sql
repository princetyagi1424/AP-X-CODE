alter table public.profiles
  add column if not exists hide_ranking boolean not null default false;
