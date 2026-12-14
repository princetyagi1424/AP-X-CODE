alter table public.submissions
  drop constraint if exists submissions_question_id_check;

alter table public.submissions
  add constraint submissions_question_id_check
  check (question_id between 1 and 41);

alter table public.submission_history
  drop constraint if exists submission_history_question_id_check;

alter table public.submission_history
  add constraint submission_history_question_id_check
  check (question_id between 1 and 41);
