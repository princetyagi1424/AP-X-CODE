# AP X CODE

A self-contained DSA practice platform for Java, Python 3 and C.

## Study material
- 41 questions across 11 topic collections.
- Every question includes a problem statement, input/output contract, 3 visible examples, a focused hint, an approach summary, complexity, and a complete start-to-finish solution in Java, Python 3 and C.
- The supplied DSA end-term PDF provided question titles only. The standalone statements, I/O formats, hints, sample data and worked solutions are platform-authored study material, not official university wording.
- No external problem-platform link is required to read the hint or solution. Use the in-page Copy code or Load in editor actions.

## AP X CODE Native Judge
- AP X CODE owns the execution flow. User source is compiled and executed in a fresh, disposable Vercel Sandbox microVM for each Run or Submit request. There is no Judge0, TIO, JDoodle, Piston or external code-execution API in the judge path.
- The compiler image is prebuilt in a private snapshot and contains OpenJDK 25 (Java 21-compatible compilation), Python 3.14 and GCC 15. The compiler binaries are infrastructure packages; the judge does not download a compiler for every test.
- User code runs as a separate unprivileged Linux user inside the microVM. Outbound network access is disabled. Source size, stdin, stdout/stderr, command duration and process memory are bounded; the microVM is stopped after the test batch.
- The source is executed, not text-matched against a reference solution. AP X CODE compares actual program output with the stored expected output after whitespace normalization.
- Run checks 3 visible examples. Run Custom executes a single user-provided stdin value without changing solved status or score. Submit checks all 10 cases (3 visible + 7 private hidden cases).
- Hidden inputs and expected outputs remain in the private, RLS-protected Supabase table. The browser never receives the hidden expected outputs. Submit requires a verified Google Firebase ID token, and only a complete 10/10 pass records Accepted progress.
- Every completed Submit attempt is saved to a private per-user submission history. Existing Firebase account linking, profiles and leaderboard logic remain in the trusted Supabase Edge Function.

## Account and progress
- Firebase Google Authentication, editable display name and profile photo, per-user accepted progress, and a public leaderboard served through a sanitized Edge Function.
- Supabase Edge Function verifies Firebase ID tokens and performs trusted profile/progress/history operations. The service-role key is never exposed in frontend JavaScript.
- RLS is enabled. Profile records, source-code history and raw leaderboard statistics are private to the trusted Edge Function; public leaderboard responses contain display names and scores only.

## Local development
```bash
npm install
npm run dev
npm run check
```

For a fresh Supabase project, apply `supabase/schema.sql` before deploying the Edge Function. The production project also has its schema and RLS policies configured. Native execution additionally requires the Vercel Sandbox project setting `APX_RUNNER_SNAPSHOT_ID` to point at a valid compiler snapshot in region `bom1`.

## Free-tier limitations
- The execution environment is self-managed by AP X CODE, but it is hosted on Vercel Sandbox. It is not independent of the hosting provider. Vercel Hobby includes monthly sandbox quotas; after those quotas are exhausted, new sandbox creation is paused until the next cycle. This means the platform can be used without a paid compiler API or API key, but it is not unlimited compute. See the [Vercel Sandbox pricing and quotas](https://vercel.com/docs/sandbox/pricing).
- Supabase and Vercel free tiers have quotas and can restrict service after allowances. Free does not mean unlimited execution or guaranteed uptime.
- The rate limiter is best-effort per serverless instance. The isolated microVM boundary, outbound network denial and short runtime limits are additional protections, not a claim that arbitrary code execution is risk-free.
