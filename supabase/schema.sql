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

-- Public leaderboard aggregate. SECURITY DEFINER exposes only aggregate counts, never other users' submissions.
create or replace function public.leaderboard_rows()
returns table(display_name text, solved_count integer, points integer)
language sql security definer set search_path = public stable
as $$
  select coalesce(p.display_name, 'Coder')::text,
         count(distinct s.question_id)::integer,
         (count(distinct s.question_id) * 100)::integer
  from public.profiles p
  left join public.submissions s on s.user_id = p.id and s.status = 'accepted'
  group by p.id, p.display_name
  order by count(distinct s.question_id) desc, p.display_name asc
  limit 100;
$$;
revoke all on function public.leaderboard_rows() from public;
grant execute on function public.leaderboard_rows() to anon, authenticated;
