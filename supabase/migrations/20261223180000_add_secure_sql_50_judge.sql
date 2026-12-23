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
revoke all on public.sql_hidden_judge_cases from anon, authenticated;
revoke all on public.sql_submission_history from anon, authenticated;
revoke all on public.sql_problem_progress from anon, authenticated;