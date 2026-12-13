# AP X CODE

A LeetCode-inspired DSA practice platform with a standard-input / standard-output coding model (not LeetCode return-function signatures).

## Included
- All 34 questions from the uploaded DSA End Term sheet, grouped into its 10 topics.
- Java, Python 3 and C editor templates with Monaco Editor.
- Code execution API proxy designed for a self-hosted Piston runner.
- Optional Supabase Google OAuth and shared leaderboard schema.
- Local progress tracking for guest sessions.

## Code execution
The Vercel API route forwards source code to the public Judge0 CE endpoint. Judge0 documents its public endpoint as suitable for small projects and testing, not guaranteed production use. It is rate-limited and may be unavailable. For durable production execution, deploy a private Judge0 instance or configure a managed provider.

## Google login and leaderboard setup
A dedicated Supabase project and Google OAuth client credentials are required. No unrelated Supabase project is reused. Run `supabase/schema.sql` in the dedicated project, enable Google under Authentication → Providers, configure Google OAuth origins and callback URLs, then enter the project URL and publishable key in Platform settings. Never put a service-role key in browser code.

The schema restricts browser-created submissions to `sample-run`; accepted leaderboard results must be written only by a trusted server-side judge. The current app does not award solved status from a compile/run.

## Question bank status
The uploaded PDF supplies 34 question titles and topic grouping only. It does not contain full problem statements, input/output contracts, constraints, examples, or test vectors. Those details must be authored and verified before a real 10-case hidden judge can be enabled.
