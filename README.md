# AP X CODE

A LeetCode-inspired DSA practice platform with a standard-input / standard-output coding model (not LeetCode return-function signatures).

## Included
- All 34 questions from the uploaded DSA End Term sheet, grouped into its 10 topics.
- Java, Python 3 and C editor templates with Monaco Editor.
- Code execution API proxy designed for a self-hosted Piston runner.
- Optional Supabase Google OAuth and shared leaderboard schema.
- Local progress tracking for guest sessions.

## Deploy
Deploy this repository to Vercel. Add `PISTON_URL` as an environment variable pointing to a private Piston instance reachable by Vercel Functions. Optionally set `PISTON_API_KEY` if your runner is protected. Do not point this app at an untrusted public execution endpoint.

## Google login + shared leaderboard
1. Create a free Supabase project.
2. Run `supabase/schema.sql` in the SQL Editor.
3. Enable Google under Authentication → Providers and configure the OAuth redirect URLs in Supabase and Google Cloud.
4. In AP X CODE → Platform settings, enter the Supabase project URL and publishable (or legacy anon) key. Never use a service-role key in the browser.

## Execution limitations
The public Piston API became restricted on February 15, 2026. A private self-hosted runner is therefore required for reliable Java/Python/C execution. The current MVP has a compile/run proxy and visible console output; the verified 10-case judge, private per-question test bank, accepted-solution scoring and anti-cheat enforcement still need to be implemented before treating submissions as accepted. No hidden test data is shipped to the browser.

## Free-tier note
Vercel and Supabase offer free tiers with quotas and limits; neither service guarantees unlimited usage. A self-hosted runner also needs a host. This repository does not intentionally enable paid services.
