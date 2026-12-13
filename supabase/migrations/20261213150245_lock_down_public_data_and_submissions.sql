-- AP X CODE security hardening.
-- Leaderboard reads must go through the sanitized Judge Edge Function.
revoke all on table public.leaderboard_stats from public, anon, authenticated;
drop policy if exists "Leaderboard stats are public" on public.leaderboard_stats;
drop policy if exists "Direct leaderboard stats access blocked" on public.leaderboard_stats;
create policy "Direct leaderboard stats access blocked"
  on public.leaderboard_stats
  for all to anon, authenticated
  using (false)
  with check (false);
grant all on table public.leaderboard_stats to service_role;

-- Retire direct access to the legacy aggregate view.
revoke all on table public.leaderboard from public, anon, authenticated;

-- Keep only the existing RLS-limited authenticated sample operations.
revoke all on table public.submissions from public, anon, authenticated;
grant select, insert on table public.submissions to authenticated;
grant all on table public.submissions to service_role;
