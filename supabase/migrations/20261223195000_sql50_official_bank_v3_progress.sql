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
