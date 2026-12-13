# AP X CODE

A self-contained DSA practice platform for Java, Python 3 and C.

## Study material
- 34 questions across 10 topic collections.
- Every question includes a problem statement, input/output contract, 3 visible examples, a focused hint, an approach summary, complexity, and a complete start-to-finish solution in Java, Python 3 and C.
- The supplied DSA end-term PDF provided question titles only. The standalone statements, I/O formats, hints, sample data and worked solutions are platform-authored study material, not official university wording.
- No external problem-platform link is required to read the hint or solution. Use the in-page Copy code or Load in editor actions.

## Judge
- 10 server-side test cases per question: 3 visible and 7 hidden. Hidden input and expected output are not sent to the browser.
- Run checks the visible examples. Submit checks the complete server-side test set.
- The judge checks actual program output against the expected output, and only a full pass records accepted progress.
- Java 62, Python 71 and C 50 execute through the public Judge0 CE service.

## Account and progress
- Firebase Google Authentication, editable display name and profile photo, per-user accepted progress, and an aggregate public leaderboard.
- Supabase Edge Function verifies Firebase ID tokens and performs trusted profile/progress changes. The service-role key is never exposed in frontend JavaScript.
- RLS is enabled. Profile records are private to the trusted Edge Function; the public leaderboard contains only display name and solved count.

## Local development
```bash
npm run dev
npm run check
```

For a fresh Supabase project, apply `supabase/schema.sql` before deploying the Edge Function. The production project also has its schema and RLS policies configured.

## Free-tier limitations
- The current setup uses free-tier services and does not intentionally provision paid infrastructure. Review provider usage and billing settings periodically; free plans have quotas.
- Judge0 CE's public hosted endpoint is third-party infrastructure, has no uptime or unlimited-use guarantee, and may rate-limit or become unavailable.
- Supabase and Vercel free tiers have quotas and can restrict service after allowances. Free does not mean unlimited execution or guaranteed uptime.
- The judge's in-memory rate limiter is best-effort per runtime instance, not a globally coordinated abuse-prevention system.
