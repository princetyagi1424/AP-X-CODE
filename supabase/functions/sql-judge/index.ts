import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const FIREBASE_ISSUER = "https://securetoken.google.com/ap-x-code";
const FIREBASE_AUDIENCE = "ap-x-code";
const FIREBASE_JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const EXECUTOR_URL = "https://ap-x-code.vercel.app/api/execute";
const BANK = JSON.parse(await Deno.readTextFile(new URL("./sql-problems.json", import.meta.url)));
const BANK_BY_ID = new Map(BANK.problems.map((problem: any) => [Number(problem.id), problem]));
const LIMITS = new Map<string, {start:number,count:number}>();

function json(req: Request, body: unknown, status = 200) {
  const origin = req.headers.get("origin") || "";
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, max-age=0",
    "X-Content-Type-Options": "nosniff",
    "Vary": "Origin"
  });
  if (!origin || /^https:\/\/ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) || /^http:\/\/localhost(?::\d+)?$/i.test(origin)) {
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "authorization, content-type, apikey, x-client-info");
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function adminClient() {
  if (!SUPABASE_URL || !SERVICE_KEY) throw new Error("SQL judge database is not configured.");
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function readJson(req: Request) {
  const text = await req.text();
  if (text.length > 180000) throw new Error("Request body is too large.");
  return JSON.parse(text || "{}");
}

async function verifyFirebase(req: Request) {
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 8192) throw new Error("Sign in with Google before submitting.");
  const verified = await jwtVerify(token, FIREBASE_JWKS, { issuer: FIREBASE_ISSUER, audience: FIREBASE_AUDIENCE });
  const claims: any = verified.payload;
  const email = String(claims.email || "").trim().toLowerCase();
  if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
    throw new Error("A verified Google sign-in is required.");
  }
  return claims;
}

async function resolveUser(admin: any, claims: any) {
  const firebaseUid = String(claims.sub || "");
  const email = String(claims.email || "").toLowerCase();
  const displayName = String(claims.name || email.split("@")[0] || "Coder");
  const avatarUrl = String(claims.picture || "");
  const { data: linked, error: linkedError } = await admin.from("profiles").select("id").eq("firebase_uid", firebaseUid).maybeSingle();
  if (linkedError) throw new Error("Could not look up your AP X CODE profile.");
  if (linked?.id) return String(linked.id);

  let authUser: any = null;
  for (let page = 1; page <= 20 && !authUser; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Could not locate your AP X CODE account.");
    authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
    if ((data?.users || []).length < 1000) break;
  }
  if (!authUser) {
    const created = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: displayName, avatar_url: avatarUrl }
    });
    if (created.error || !created.data.user) {
      for (let page = 1; page <= 20 && !authUser; page++) {
        const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (error) break;
        authUser = (data?.users || []).find((user: any) => String(user.email || "").toLowerCase() === email) || null;
        if ((data?.users || []).length < 1000) break;
      }
      if (!authUser) throw new Error("Could not create or recover your AP X CODE account.");
    } else {
      authUser = created.data.user;
    }
  }
  const { error: profileError } = await admin.from("profiles").upsert({
    id: authUser.id,
    display_name: displayName,
    avatar_url: avatarUrl,
    firebase_uid: firebaseUid
  }, { onConflict: "id" });
  if (profileError) throw new Error("Could not link your Google account to AP X CODE.");
  return String(authUser.id);
}

function checkRate(req: Request, action: string) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const key = action + ":" + ip;
  const now = Date.now();
  if (LIMITS.size > 5000) {
    for (const [oldKey, slot] of LIMITS) if (now - slot.start > 120000) LIMITS.delete(oldKey);
  }
  const slot = LIMITS.get(key) || { start: now, count: 0 };
  if (now - slot.start >= 60000) { slot.start = now; slot.count = 0; }
  slot.count++;
  LIMITS.set(key, slot);
  const cap = action === "submit" ? 4 : action === "run" ? 12 : 20;
  return slot.count <= cap;
}

async function executeSql(code: string, referenceSolution: string, cases: any[], action: string, authorization: string, req: Request) {
  const response = await fetch(EXECUTOR_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(action === "submit" && authorization ? { "Authorization": authorization } : {}),
      "x-apx-client-ip": req.headers.get("cf-connecting-ip") || "sql-judge"
    },
    body: JSON.stringify({
      action,
      language: "sql",
      code,
      referenceSolution,
      cases
    }),
    signal: AbortSignal.timeout(120000)
  });
  const payload: any = await response.json().catch(() => null);
  if (!response.ok || !payload || !Array.isArray(payload.results) || payload.results.length !== cases.length) {
    throw new Error(String(payload?.error || "AP X CODE SQL runner is temporarily unavailable."));
  }
  return payload.results;
}

async function getProgress(admin: any, userId: string) {
  const { data, error } = await admin.from("sql_problem_progress")
    .select("question_id,accepted_at")
    .eq("user_id", userId)
    .order("accepted_at", { ascending: true });
  if (error) throw new Error("Could not load SQL 50 progress.");
  const solvedIds = [...new Set((data || []).map((row: any) => Number(row.question_id)))].sort((a, b) => a - b);
  return { solvedIds, sqlSolvedCount: solvedIds.length, totalQuestions: 50, hasSql50Badge: solvedIds.length === 50 };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json(req, { ok: true });
  const admin = adminClient();

  if (req.method === "GET") {
    const username = new URL(req.url).searchParams.get("publicProfile");
    if (!username) return json(req, { error: "A public profile username is required." }, 400);
    const { data: profile, error: profileError } = await admin.from("profiles")
      .select("id,username")
      .eq("username", username.trim().toLowerCase())
      .maybeSingle();
    if (profileError || !profile) return json(req, { error: "Developer profile not found." }, 404);
    const progress = await getProgress(admin, profile.id);
    return json(req, { username: profile.username, ...progress });
  }

  if (req.method !== "POST") return json(req, { error: "Method not allowed." }, 405);
  let body: any;
  try { body = await readJson(req); }
  catch (error) { return json(req, { error: error instanceof Error ? error.message : "Invalid request body." }, 400); }

  const action = String(body.action || "");
  if (!["run", "submit", "progress"].includes(action)) return json(req, { error: "Invalid SQL judge action." }, 400);
  if (!checkRate(req, action)) return json(req, { error: "SQL 50 request limit reached. Wait one minute and retry." }, 429);

  if (action === "progress") {
    try {
      const claims = await verifyFirebase(req);
      const userId = await resolveUser(admin, claims);
      return json(req, await getProgress(admin, userId));
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Could not load SQL progress." }, 401);
    }
  }

  const questionId = Number(body.questionId);
  const problem: any = BANK_BY_ID.get(questionId);
  const code = body.code;
  if (!problem || typeof code !== "string" || !code.trim() || code.length > 20000) {
    return json(req, { error: "Invalid SQL question or query." }, 400);
  }

  let claims: any = null;
  let userId: string | null = null;
  if (action === "submit") {
    try {
      claims = await verifyFirebase(req);
      userId = await resolveUser(admin, claims);
    } catch (error) {
      return json(req, { error: error instanceof Error ? error.message : "Sign in before submitting." }, 401);
    }
  }

  let tests = problem.examples.map((example: any) => ({
    input: problem.schema + "\n" + example.input,
    expected: example.output
  }));
  if (action === "submit") {
    const { data: hiddenRows, error } = await admin.from("sql_hidden_judge_cases")
      .select("case_number,setup_sql")
      .eq("question_id", questionId)
      .order("case_number", { ascending: true });
    if (error || !Array.isArray(hiddenRows) || hiddenRows.length !== 7 ||
        hiddenRows.some((row: any, index: number) =>
          Number(row.case_number) !== index + 4 || typeof row.setup_sql !== "string" || !row.setup_sql.trim())) {
      console.error("[sql-judge] private test suite unavailable", { questionId, reason: error?.message || "Seven hidden cases missing." });
      return json(req, { error: "The private SQL test suite is temporarily unavailable. Your submission was not judged or saved." }, 503);
    }
    tests = tests.concat(hiddenRows.map((row: any) => ({ input: problem.schema + "\n" + row.setup_sql })));
  }

  let results: any[];
  try {
    results = await executeSql(code, problem.solution, tests, action, req.headers.get("Authorization") || "", req);
  } catch (error) {
    console.error("[sql-judge] execution failed", { questionId, action, reason: error instanceof Error ? error.message.slice(0, 300) : String(error) });
    return json(req, { error: "SQL runner unavailable. No verdict was saved; please retry." }, 503);
  }

  const passed = results.filter((result: any) => result.passed === true).length;
  const runtimeValues = results.map((result: any) => Number(result.runtimeMs)).filter(Number.isFinite);
  const runtimeMs = runtimeValues.length ? Math.round(Math.max(...runtimeValues)) : null;

  if (action === "run") {
    return json(req, {
      mode: "run",
      passed,
      total: 3,
      results: results.map((result: any, index: number) => ({
        case: index + 1,
        passed: result.passed === true,
        status: String(result.status || "Execution Error"),
        expected: result.expected || "",
        actual: result.actual || "",
        error: result.stderr || ""
      }))
    });
  }

  const accepted = results.length === 10 && passed === 10;
  const statusText = results.map((result: any) => String(result.status || "")).join(" | ");
  const verdict = accepted ? "Accepted"
    : /Time Limit Exceeded/i.test(statusText) ? "Time Limit Exceeded"
    : /Output Limit Exceeded/i.test(statusText) ? "Output Limit Exceeded"
    : /SQL Error/i.test(statusText) ? "SQL Error"
    : "Wrong Answer";

  const { data: history, error: historyError } = await admin.from("sql_submission_history").insert({
    user_id: userId,
    question_id: questionId,
    source_code: code,
    verdict,
    passed_tests: passed,
    total_tests: 10,
    runtime_ms: runtimeMs
  }).select("id").single();
  if (historyError || !history) {
    console.error("[sql-judge] history insert failed", historyError?.message);
    return json(req, { error: "The SQL judge finished, but the attempt could not be saved. Please retry." }, 500);
  }

  const wasSql50Unlocked = accepted ? (await getProgress(admin, userId!)).hasSql50Badge : false;
  if (accepted) {
    const { error: progressError } = await admin.from("sql_problem_progress").upsert({
      user_id: userId,
      question_id: questionId,
      accepted_at: new Date().toISOString(),
      submission_id: history.id
    }, { onConflict: "user_id,question_id" });
    if (progressError) {
      console.error("[sql-judge] progress save failed", progressError.message);
      return json(req, { error: "Your accepted query was saved, but SQL progress could not be updated. Refresh your progress." }, 500);
    }
  }

  const progress = await getProgress(admin, userId!);
  return json(req, {
    mode: "submit",
    accepted,
    verdict,
    passed,
    total: 10,
    visiblePassed: results.slice(0, 3).filter((item: any) => item.passed === true).length,
    hiddenPassed: results.slice(3).filter((item: any) => item.passed === true).length,
    hiddenTotal: 7,
    runtimeMs,
    results: results.slice(0, 3).map((result: any, index: number) => ({
      case: index + 1,
      passed: result.passed === true,
      status: String(result.status || "Execution Error"),
      expected: result.expected || "",
      actual: result.actual || "",
      error: result.stderr || ""
    })),
    hiddenSummary: "Seven private cases were evaluated. Individual inputs and outputs remain hidden.",
    ...progress,
    badgeAwardedNow: accepted && !wasSql50Unlocked && progress.hasSql50Badge
  });
});