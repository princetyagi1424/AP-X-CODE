-- AP X CODE: run this in Supabase SQL Editor on a fresh project.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  firebase_uid text,
  created_at timestamptz not null default now()
);
alter table public.profiles add column if not exists firebase_uid text;
create unique index if not exists profiles_firebase_uid_unique
  on public.profiles(firebase_uid) where firebase_uid is not null;

create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 1 and 41),
  language text not null check (language in ('java','python','c')),
  status text not null check (status in ('accepted','sample-run','wrong-answer','runtime-error')),
  created_at timestamptz not null default now()
);
drop index if exists public.submissions_user_question_idx;
create unique index if not exists submissions_user_question_unique
  on public.submissions(user_id, question_id);

-- Private per-attempt history. Only the trusted Judge Edge Function (service_role)
-- can read or write these source-code records; never expose them through the browser Data API.
create table if not exists public.submission_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 1 and 41),
  language text not null check (language in ('java','python','c')),
  source_code text not null check (char_length(source_code) between 1 and 20000),
  verdict text not null check (verdict in ('Accepted','Wrong Answer','Compilation Error','Runtime Error','Time Limit Exceeded')),
  passed_tests integer not null check (passed_tests between 0 and 10),
  total_tests integer not null default 10 check (total_tests = 10),
  created_at timestamptz not null default now()
);
create index if not exists submission_history_user_created_idx
  on public.submission_history(user_id, created_at desc, id desc);
alter table public.submission_history enable row level security;
drop policy if exists "Direct submission history access blocked" on public.submission_history;
create policy "Direct submission history access blocked" on public.submission_history
  for all to anon, authenticated using (false) with check (false);
revoke all on table public.submission_history from public, anon, authenticated;
grant all on table public.submission_history to service_role;
grant usage, select on sequence public.submission_history_id_seq to service_role;

alter table public.profiles enable row level security;
drop policy if exists "Direct profile access blocked" on public.profiles;
create policy "Direct profile access blocked" on public.profiles
  for all to anon, authenticated using (false) with check (false);
alter table public.submissions enable row level security;
drop policy if exists "Profiles are publicly readable" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can read own submissions" on public.submissions;
drop policy if exists "Users can create own submissions" on public.submissions;
drop policy if exists "Users can create own sample runs" on public.submissions;
create policy "Users can read own submissions" on public.submissions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users can create own sample runs" on public.submissions
  for insert to authenticated with check ((select auth.uid()) = user_id and status = 'sample-run');
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.submissions from public, anon, authenticated;
grant select, insert on table public.submissions to authenticated;
grant all on table public.submissions to service_role;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name, avatar_url)
  values(new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'avatar_url')
  on conflict (id) do nothing;
  return new;
end; $$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.leaderboard_stats (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Coder',
  solved_count integer not null default 0 check (solved_count >= 0),
  updated_at timestamptz not null default now()
);
alter table public.leaderboard_stats enable row level security;
drop policy if exists "Leaderboard stats are public" on public.leaderboard_stats;
drop policy if exists "Direct leaderboard stats access blocked" on public.leaderboard_stats;
create policy "Direct leaderboard stats access blocked" on public.leaderboard_stats
  for all to anon, authenticated using (false) with check (false);
revoke all on table public.leaderboard_stats from public, anon, authenticated;
grant all on table public.leaderboard_stats to service_role;

create or replace function public.refresh_leaderboard_user(p_user_id uuid)
returns void language plpgsql security definer set search_path = public
as $$
declare n text; dsa_count integer; sql_count integer;
begin
  select coalesce(display_name,'Coder') into n from public.profiles where id=p_user_id;
  select count(distinct question_id)::integer into dsa_count
    from public.submissions where user_id=p_user_id and status='accepted';
  select count(distinct question_id)::integer into sql_count
    from public.sql50_problem_progress_v3 where user_id=p_user_id;
  insert into public.leaderboard_stats(user_id,display_name,solved_count,updated_at)
  values(p_user_id,coalesce(n,'Coder'),coalesce(dsa_count,0)+coalesce(sql_count,0),now())
  on conflict(user_id) do update set
    display_name=excluded.display_name,
    solved_count=excluded.solved_count,
    updated_at=now();
end; $$;
revoke all on function public.refresh_leaderboard_user(uuid) from public, anon, authenticated;
grant execute on function public.refresh_leaderboard_user(uuid) to service_role;

create or replace function public.on_accepted_submission_refresh()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  if new.status='accepted' then perform public.refresh_leaderboard_user(new.user_id); end if;
  return new;
end; $$;
revoke all on function public.on_accepted_submission_refresh() from public, anon, authenticated;
drop trigger if exists submissions_refresh_leaderboard on public.submissions;
create trigger submissions_refresh_leaderboard
  after insert or update of status on public.submissions
  for each row execute function public.on_accepted_submission_refresh();

create or replace function public.on_profile_refresh_leaderboard()
returns trigger language plpgsql security definer set search_path = public
as $$ begin
  perform public.refresh_leaderboard_user(new.id);
  return new;
end; $$;
revoke all on function public.on_profile_refresh_leaderboard() from public, anon, authenticated;
drop trigger if exists profiles_refresh_leaderboard on public.profiles;
create trigger profiles_refresh_leaderboard
  after insert or update of display_name on public.profiles
  for each row execute function public.on_profile_refresh_leaderboard();

insert into public.leaderboard_stats(user_id,display_name,solved_count)
select
  p.id,
  coalesce(p.display_name,'Coder'),
  (
    (select count(distinct s.question_id)::integer
       from public.submissions s
      where s.user_id=p.id and s.status='accepted')
    +
    (select count(distinct q.question_id)::integer
       from public.sql50_problem_progress_v3 q
      where q.user_id=p.id)
  )::integer
from public.profiles p
on conflict(user_id) do update set
  display_name=excluded.display_name,
  solved_count=excluded.solved_count,
  updated_at=now();

-- Store hidden judge inputs and expected outputs outside the public GitHub repository.
create table if not exists public.hidden_judge_cases (
  question_id integer not null check (question_id between 1 and 41),
  case_number integer not null check (case_number between 4 and 10),
  stdin text not null,
  expected_output text not null,
  created_at timestamptz not null default now(),
  primary key (question_id, case_number)
);
alter table public.hidden_judge_cases enable row level security;
drop policy if exists "Hidden judge cases are server-only" on public.hidden_judge_cases;
create policy "Hidden judge cases are server-only"
  on public.hidden_judge_cases
  for all to anon, authenticated
  using (false)
  with check (false);
revoke all on table public.hidden_judge_cases from public, anon, authenticated;
grant all on table public.hidden_judge_cases to service_role;


-- SQL 50 study plan: private test setups, submission history and verified progress.
create table if not exists public.sql_hidden_judge_cases (
  question_id integer not null check (question_id between 42 and 91),
  case_number smallint not null check (case_number between 4 and 10),
  setup_sql text not null check (char_length(setup_sql) between 1 and 12000),
  created_at timestamptz not null default now(),
  primary key (question_id, case_number)
);
create table if not exists public.sql_submission_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 42 and 91),
  source_code text not null check (char_length(source_code) between 1 and 20000),
  verdict text not null check (verdict in ('Accepted','Wrong Answer','SQL Error','Time Limit Exceeded','Output Limit Exceeded','Execution Error')),
  passed_tests smallint not null check (passed_tests between 0 and 10),
  total_tests smallint not null default 10 check (total_tests = 10),
  runtime_ms integer check (runtime_ms is null or runtime_ms >= 0),
  created_at timestamptz not null default now()
);
create table if not exists public.sql_problem_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 42 and 91),
  accepted_at timestamptz not null default now(),
  submission_id bigint references public.sql_submission_history(id) on delete set null,
  primary key (user_id, question_id)
);
create index if not exists sql_submission_history_user_created_idx on public.sql_submission_history(user_id, created_at desc);
create index if not exists sql_submission_history_question_idx on public.sql_submission_history(question_id, created_at desc);
create index if not exists sql_problem_progress_user_idx on public.sql_problem_progress(user_id, accepted_at desc);
alter table public.sql_hidden_judge_cases enable row level security;
alter table public.sql_submission_history enable row level security;
alter table public.sql_problem_progress enable row level security;
revoke all on public.sql_hidden_judge_cases, public.sql_submission_history, public.sql_problem_progress from public, anon, authenticated;
grant all on public.sql_hidden_judge_cases, public.sql_submission_history, public.sql_problem_progress to service_role;
grant usage, select on sequence public.sql_submission_history_id_seq to service_role;


-- SQL 50 catalogue version 3: legacy custom SQL progress is intentionally not carried forward.
-- The new official LeetCode SQL 50 starts with fresh, correctly mapped completion records.
create table if not exists public.sql50_problem_progress_v3 (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id integer not null check (question_id between 42 and 91),
  accepted_at timestamptz not null default now(),
  submission_id bigint references public.sql_submission_history(id) on delete set null,
  primary key (user_id, question_id)
);
create index if not exists sql50_problem_progress_v3_user_idx
  on public.sql50_problem_progress_v3(user_id, accepted_at desc);
alter table public.sql50_problem_progress_v3 enable row level security;
revoke all on public.sql50_problem_progress_v3 from public, anon, authenticated;
grant all on public.sql50_problem_progress_v3 to service_role;
