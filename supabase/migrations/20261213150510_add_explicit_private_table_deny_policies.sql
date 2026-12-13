-- Explicit deny policies keep private table APIs inaccessible to client roles.
drop policy if exists "Direct profile access blocked" on public.profiles;
create policy "Direct profile access blocked" on public.profiles
  for all to anon, authenticated using (false) with check (false);
drop policy if exists "Direct submission history access blocked" on public.submission_history;
create policy "Direct submission history access blocked" on public.submission_history
  for all to anon, authenticated using (false) with check (false);
revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.submission_history from public, anon, authenticated;
grant all on table public.profiles to service_role;
grant all on table public.submission_history to service_role;
