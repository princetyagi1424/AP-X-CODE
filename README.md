# AP X CODE

A self-contained DSA practice platform for Java, Python 3 and C.

## Study material
- 41 questions across 11 topic collections.
- Every question includes a problem statement, input/output contract, 3 visible examples, a focused hint, an approach summary, complexity, and a complete start-to-finish solution in Java, Python 3 and C.
- The supplied DSA end-term PDF provided question titles only. The standalone statements, I/O formats, hints, sample data and worked solutions are platform-authored study material, not official university wording.
- No external problem-platform link is required to read the hint or solution. Use the in-page Copy code or Load in editor actions.

## Judge and submissions
- 10 server-side test cases per question: 3 visible and 7 hidden. Hidden inputs and expected outputs are stored in an RLS-protected Supabase table and are not embedded in the public repository or sent to the browser.
- Run checks the visible examples. Run Custom executes one user-provided stdin input without changing solved status or score. Submit checks the complete server-side test set.
- Every completed Submit attempt is saved to a private per-user submission history, including source code, language, verdict, passed-test count and timestamp. Users can review older code from the My Submissions view after signing in.
- The history endpoint verifies Firebase Google ID tokens and filters every query by the linked user's internal account ID. Source code history is not publicly readable through the Data API.
- Only a full 10/10 pass records accepted progress in the existing submissions table. Repeated attempts remain in history without inflating leaderboard points.
- Java, Python 3 and C execute through the public Judge0 CE runner first, then the no-key TIO sandbox if Judge0 is unavailable. The fallback is server-to-server, uses no external API key, and compares each output against the same expected test data. Run checks the 3 visible cases; Submit checks all 10 cases (3 visible + 7 private hidden cases).

## Account and progress
- Firebase Google Authentication, editable display name and profile photo, per-user accepted progress, and a public leaderboard served through a sanitized Edge Function.
- Supabase Edge Function verifies Firebase ID tokens and performs trusted profile/progress/history operations. The service-role key is never exposed in frontend JavaScript.
- RLS is enabled. Profile records, source-code history and raw leaderboard statistics are private to the trusted Edge Function; public leaderboard responses contain display names and scores only.

## Local development
```bash
npm run dev
npm run check
```

For a fresh Supabase project, apply `supabase/schema.sql` before deploying the Edge Function. The production project also has its schema and RLS policies configured.

## Free-tier limitations
- The current setup uses free-tier services and does not intentionally provision paid infrastructure. Review provider usage and billing settings periodically; free plans have quotas.
- Judge0 CE and TIO are public third-party execution services, with no uptime or unlimited-use guarantee. The judge automatically falls back to TIO when Judge0 is unavailable; either service may still be temporarily unavailable or rate-limit traffic.
- Supabase and Vercel free tiers have quotas and can restrict service after allowances. Free does not mean unlimited execution or guaranteed uptime.
- The judge's in-memory rate limiter is best-effort per runtime instance, not a globally coordinated abuse-prevention system.
