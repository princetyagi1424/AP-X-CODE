create or replace function public.refresh_leaderboard_user(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  n text;
  dsa_count integer;
  sql_count integer;
begin
  select coalesce(display_name, 'Coder')
    into n
    from public.profiles
    where id = p_user_id;

  select count(distinct question_id)::integer
    into dsa_count
    from public.submissions
    where user_id = p_user_id and status = 'accepted';

  select count(distinct question_id)::integer
    into sql_count
    from public.sql50_problem_progress_v3
    where user_id = p_user_id;

  insert into public.leaderboard_stats(user_id, display_name, solved_count, updated_at)
  values (p_user_id, coalesce(n, 'Coder'), coalesce(dsa_count, 0) + coalesce(sql_count, 0), now())
  on conflict (user_id) do update set
    display_name = excluded.display_name,
    solved_count = excluded.solved_count,
    updated_at = now();
end;
$$;

revoke all on function public.refresh_leaderboard_user(uuid) from public, anon, authenticated;
grant execute on function public.refresh_leaderboard_user(uuid) to service_role;

-- Backfill every existing account so previous SQL 50 solves are included immediately.
insert into public.leaderboard_stats(user_id, display_name, solved_count, updated_at)
select
  p.id,
  coalesce(p.display_name, 'Coder'),
  (
    (select count(distinct s.question_id)::integer
       from public.submissions s
      where s.user_id = p.id and s.status = 'accepted')
    +
    (select count(distinct q.question_id)::integer
       from public.sql50_problem_progress_v3 q
      where q.user_id = p.id)
  )::integer,
  now()
from public.profiles p
on conflict (user_id) do update set
  display_name = excluded.display_name,
  solved_count = excluded.solved_count,
  updated_at = now();
