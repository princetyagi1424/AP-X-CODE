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
