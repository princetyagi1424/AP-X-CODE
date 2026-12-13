# AP X CODE

A lightweight DSA practice platform for Java, Python 3 and C with stdin/stdout execution.

## Included
- 34 questions from the supplied DSA End Term topic-wise title sheet, grouped into 10 topics.
- Platform-authored standalone problem statements, I/O contracts, examples and two judge cases per problem. The supplied PDF contained titles only; these expanded specifications are not represented as official university statements.
- Monaco editor, stdin/stdout runner, and authenticated submission flow.
- Firebase Google Authentication, per-user accepted progress, and a public aggregate leaderboard. Supabase Auth is used as the internal user-ID/foreign-key layer.
- Trusted Supabase Edge Function judge. Test inputs/expected outputs are held server-side; accepted records are written using the Edge Function's service-role environment, never from the browser.
- RLS prevents users from inserting accepted submissions directly.

## Local development
```bash
npm run dev
```

## Backend
Project URL: `https://nzxmpzswpffceptefyjz.supabase.co`

The `judge` Edge Function verifies Firebase ID tokens itself, so gateway JWT verification is disabled. It uses Supabase's injected `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` environment variables and calls the public Judge0 CE endpoint for Java 62, Python 71 and C 50.

Run `supabase/schema.sql` on a fresh project. The production project already has the schema and the RLS-protected aggregate-only `leaderboard_stats` table, maintained by database triggers applied.

## Authentication
Google sign-in is handled by Firebase Authentication. Firebase ID tokens are verified server-side by the `judge` Edge Function. On first login, the function links the verified Firebase email to an internal Supabase Auth user and stores the Firebase UID in `profiles.firebase_uid`.

## Important free-tier limitations
- The app does not provision paid infrastructure or require a payment card in its current configuration.
- Judge0 CE's public hosted endpoint is third-party infrastructure, has no uptime or unlimited-use guarantee, and may rate-limit or become unavailable.
- Supabase and Vercel free tiers have quotas and may pause or restrict projects after their free allowances. Zero cost cannot mean unlimited execution or guaranteed uptime.
- Two server-side test cases are currently configured per problem. Expand and validate the test bank before treating this as a production competitive-programming judge.
