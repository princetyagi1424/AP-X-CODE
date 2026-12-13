-- AP X CODE: run this in Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now()
);
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 1 and 34),
  language text not null check (language in ('java','python','c')),
  status text not null check (status in ('accepted','sample-run','wrong-answer','runtime-error')),
  created_at timestamptz not null default now()
);
create index if not exists submissions_user_question_idx on public.submissions(user_id, question_id);
alter table public.profiles enable row level security;
alter table public.submissions enable row level security;
drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable" on public.profiles for select using (true);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "Users can read own submissions" on public.submissions;
create policy "Users can read own submissions" on public.submissions for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Users can create own submissions" on public.submissions;
create policy "Users can create own sample runs" on public.submissions for insert to authenticated with check ((select auth.uid()) = user_id and status = 'sample-run');
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)), new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
create or replace view public.leaderboard with (security_invoker = true) as
select p.id, p.display_name, count(distinct s.question_id)::integer as solved_count,
       (count(distinct s.question_id) * 100)::integer as points
from public.profiles p left join public.submissions s on s.user_id = p.id and s.status = 'accepted'
group by p.id, p.display_name;
grant select on public.leaderboard to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.submissions to authenticated;
-- Accepted verdicts must be written only by a trusted server-side judge. Never expose service-role credentials in the browser.

-- Public aggregate-only leaderboard. No user can write stats directly.
create table if not exists public.leaderboard_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Coder',
  solved_count integer not null default 0 check (solved_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.leaderboard_stats enable row level security;
drop policy if exists "Leaderboard stats are public" on public.leaderboard_stats;
create policy "Leaderboard stats are public" on public.leaderboard_stats for select to anon, authenticated using (true);
revoke all on public.leaderboard_stats from anon, authenticated;
grant select on public.leaderboard_stats to anon, authenticated;

create or replace function public.refresh_leaderboard_user(p_user_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare n text; c integer;
begin
  select coalesce(display_name,'Coder') into n from public.profiles where id=p_user_id;
  select count(distinct question_id)::integer into c from public.submissions where user_id=p_user_id and status='accepted';
  insert into public.leaderboard_stats(user_id,display_name,solved_count,updated_at)
  values(p_user_id,coalesce(n,'Coder'),coalesce(c,0),now())
  on conflict(user_id) do update set display_name=excluded.display_name, solved_count=excluded.solved_count, updated_at=now();
end; $$;
revoke all on function public.refresh_leaderboard_user(uuid) from public, anon, authenticated;

create or replace function public.on_accepted_submission_refresh()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  if new.status='accepted' then perform public.refresh_leaderboard_user(new.user_id); end if;
  return new;
end; $$;
revoke all on function public.on_accepted_submission_refresh() from public, anon, authenticated;
drop trigger if exists submissions_refresh_leaderboard on public.submissions;
create trigger submissions_refresh_leaderboard after insert or update of status on public.submissions
for each row execute function public.on_accepted_submission_refresh();

create or replace function public.on_profile_refresh_leaderboard()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  perform public.refresh_leaderboard_user(new.id);
  return new;
end; $$;
revoke all on function public.on_profile_refresh_leaderboard() from public, anon, authenticated;
drop trigger if exists profiles_refresh_leaderboard on public.profiles;
create trigger profiles_refresh_leaderboard after insert or update of display_name on public.profiles
for each row execute function public.on_profile_refresh_leaderboard();

insert into public.leaderboard_stats(user_id,display_name,solved_count)
select p.id,coalesce(p.display_name,'Coder'),count(distinct s.question_id)::integer
from public.profiles p left join public.submissions s on s.user_id=p.id and s.status='accepted'
group by p.id,p.display_name
on conflict(user_id) do update set display_name=excluded.display_name,solved_count=excluded.solved_count,updated_at=now();
