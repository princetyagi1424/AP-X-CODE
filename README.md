# AP X CODE

A lightweight DSA practice platform for Java, Python 3 and C with stdin/stdout execution.

## Included
- 34 questions grouped into 10 topic collections.
- Each question has a platform-authored standalone problem statement, input/output contract and 3 visible examples. The supplied university PDF contained titles only; the expanded statements and examples are AP X CODE study material, not official university wording.
- The judge keeps 10 test cases per question on the server: 3 visible examples and 7 hidden cases. Hidden inputs and expected outputs are not sent to the browser.
- Monaco editor, per-question/per-language local code drafts, Java/Python/C execution, and authenticated submissions.
- Firebase Google Authentication, editable display name and profile photo, per-user accepted progress, and a public aggregate leaderboard.
- Supabase Edge Function verifies Firebase ID tokens and uses server-side credentials for account linking and accepted-progress writes. No service-role key is exposed in frontend code.
- Row Level Security is enabled. Profile records are private to the trusted Edge Function; the public leaderboard exposes only display name and solved count.

## Local development
```bash
npm run dev
npm run check
```

## Backend
Project URL: `https://nzxmpzswpffceptefyjz.supabase.co`

The `judge` Edge Function verifies Firebase ID tokens itself, so gateway JWT verification is disabled. It calls the public Judge0 CE endpoint for Java 62, Python 71 and C 50.

For a fresh Supabase project, apply `supabase/schema.sql` before deploying the Edge Function. The schema includes the Firebase UID mapping and the unique user/question constraint required by accepted-submission upserts.

## Authentication
Google sign-in is handled by Firebase Authentication. Firebase ID tokens are verified server-side by the `judge` Edge Function. On first login, the function links the verified Firebase email to an internal Supabase Auth user and stores the Firebase UID in `profiles.firebase_uid`.

## Free-tier limitations
- The current setup uses free-tier services and does not intentionally provision paid infrastructure. Check provider usage and billing settings periodically; free tiers have quotas.
- Judge0 CE's public hosted endpoint is third-party infrastructure, has no uptime or unlimited-use guarantee, and may rate-limit or become unavailable.
- Supabase and Vercel free tiers have quotas and may pause or restrict projects after their free allowances. Free does not mean unlimited execution or guaranteed uptime.
- The judge's per-instance in-memory rate limiter is best-effort; it is not a globally coordinated abuse-prevention system.
