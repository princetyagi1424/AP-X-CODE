grant all on public.sql_hidden_judge_cases, public.sql_submission_history, public.sql_problem_progress to service_role;
grant usage, select on sequence public.sql_submission_history_id_seq to service_role;
