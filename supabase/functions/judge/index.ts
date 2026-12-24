import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

type Pair = [string, string];
const visibleTestBank = JSON.parse("{\"1\":[[\"5\\n0 1 0 3 12\",\"1 3 12 0 0\"],[\"6\\n0 0 1 0 2 0\",\"1 2 0 0 0 0\"],[\"4\\n1 0 2 0\",\"1 2 0 0\"]],\"2\":[[\"6\\n12 35 1 10 34 1\",\"34\"],[\"5\\n5 5 4 4 3\",\"4\"],[\"2\\n1 2\",\"1\"]],\"3\":[[\"8\\n4 3 2 7 8 2 3 1\",\"2 3\"],[\"6\\n1 1 2 2 3 3\",\"1 2 3\"],[\"5\\n1 2 3 4 5\",\"-1\"]],\"4\":[[\"7 3\\n1 2 3 4 5 6 7\",\"5 6 7 1 2 3 4\"],[\"5 7\\n1 2 3 4 5\",\"4 5 1 2 3\"],[\"4 0\\n1 2 3 4\",\"1 2 3 4\"]],\"5\":[[\"leetcode\",\"l\"],[\"loveleetcode\",\"v\"],[\"aabb\",\"-1\"]],\"6\":[[\"Hello World\",\"3 7\"],[\"AEIOUxyz\",\"5 3\"],[\"rhythm\",\"0 6\"]],\"7\":[[\"A man, a plan, a canal: Panama\",\"true\"],[\"race a car\",\"false\"],[\"Madam\",\"true\"]],\"8\":[[\"xyzzaz\",\"1\"],[\"aababcabc\",\"4\"],[\"abcabc\",\"4\"]],\"9\":[[\"38\",\"2\"],[\"0\",\"0\"],[\"9\",\"9\"]],\"10\":[[\"5\",\"120\"],[\"0\",\"1\"],[\"1\",\"1\"]],\"11\":[[\"81\",\"true\"],[\"45\",\"false\"],[\"1\",\"true\"]],\"12\":[[\"5\\n1 2 2 4 5\",\"true\"],[\"4\\n1 3 2 4\",\"false\"],[\"1\\n5\",\"true\"]],\"13\":[[\"hello\",\"holle\"],[\"leetcode\",\"leotcede\"],[\"aA\",\"Aa\"]],\"14\":[[\"ab#c\\nad#c\",\"true\"],[\"ab##\\nc#d#\",\"true\"],[\"a#c\\nb\",\"false\"]],\"15\":[[\"()[]{}\",\"true\"],[\"(]\",\"false\"],[\"([])\",\"true\"]],\"16\":[[\"abbaca\",\"ca\"],[\"azxxzy\",\"ay\"],[\"s\",\"s\"]],\"17\":[[\"5\\n5 2 C D +\",\"30\"],[\"4\\n5 -2 4 C\",\"3\"],[\"1\\n10\",\"10\"]],\"18\":[[\"(1+(2*3)+((8)/4))+1\",\"3\"],[\"(1)+((2))+(((3)))\",\"3\"],[\"1+(2*3)/(2-1)\",\"1\"]],\"19\":[[\"8\\n73 74 75 71 69 72 76 73\",\"1 1 4 2 1 1 0 0\"],[\"4\\n30 40 50 60\",\"1 1 1 0\"],[\"3\\n30 60 90\",\"1 1 0\"]],\"20\":[[\"4\\n4 5 2 25\",\"5 25 25 -1\"],[\"5\\n13 7 6 12 10\",\"-1 12 12 -1 -1\"],[\"1\\n5\",\"-1\"]],\"21\":[[\"4\\n4 8 5 2\",\"2 5 2 -1\"],[\"4\\n1 3 2 4\",\"-1 2 -1 -1\"],[\"1\\n5\",\"-1\"]],\"22\":[[\"6 3\\n2 1 5 1 3 2\",\"9\"],[\"5 2\\n-1 -2 -3 -4 -5\",\"-3\"],[\"3 1\\n5 -1 4\",\"5\"]],\"23\":[[\"7 4\\n1 2 1 3 4 2 3\",\"3 4 4 3\"],[\"5 3\\n1 1 1 1 1\",\"1 1 1\"],[\"3 1\\n5 5 2\",\"1 1 1\"]],\"24\":[[\"9\\n1 8 6 2 5 4 8 3 7\",\"49\"],[\"2\\n1 1\",\"1\"],[\"4\\n1 1 1 1\",\"3\"]],\"25\":[[\"4 9\\n2 7 11 15\",\"0 1\"],[\"3 6\\n3 2 4\",\"1 2\"],[\"2 6\\n3 3\",\"0 1\"]],\"26\":[[\"4 5\\n1 3 5 6\",\"2\"],[\"4 2\\n1 3 5 6\",\"1\"],[\"4 7\\n1 3 5 6\",\"4\"]],\"27\":[[\"6 8\\n5 7 7 8 8 10\",\"3 4\"],[\"6 6\\n5 7 7 8 8 10\",\"-1 -1\"],[\"0 0\\n\",\"-1 -1\"]],\"28\":[[\"5 5\\n2 3 4 7 11\",\"9\"],[\"4 2\\n1 2 3 4\",\"6\"],[\"1 1\\n2\",\"1\"]],\"29\":[[\"4\\n1 2 3 4\",\"2 3 4\"],[\"1\\n9\",\"Empty\"],[\"2\\n1 2\",\"2\"]],\"30\":[[\"5\\n10 20 30 40 50\",\"5\"],[\"0\",\"0\"],[\"1\\n7\",\"1\"]],\"31\":[[\"3 9\\n1 2 3\",\"9 1 2 3\"],[\"0 7\",\"7\"],[\"1 5\\n9\",\"5 9\"]],\"32\":[[\"4 1\\n3 2 0 -4\",\"true\"],[\"3 -1\\n1 2 3\",\"false\"],[\"1 0\\n5\",\"true\"]],\"33\":[[\"5\\n1 2 3 4 5\",\"5 4 3 2 1\"],[\"0\\n\",\"Empty\"],[\"1\\n7\",\"7\"]],\"34\":[[\"526\",\"true\"],[\"1800\",\"false\"],[\"0\",\"true\"]],\"35\":[[\"5 3\\n10 20 30 40 50\",\"10 20 40 50\"],[\"1 1\\n9\",\"Empty\"],[\"4 1\\n1 2 3 4\",\"2 3 4\"]],\"36\":[[\"abcabcbb\",\"3\"],[\"bbbbb\",\"1\"],[\"pwwkew\",\"3\"]],\"37\":[[\"5\\n0 1 3 4\",\"2\"],[\"3\\n0 1\",\"2\"],[\"1\\n\",\"0\"]],\"38\":[[\"7\\n-1 2 -3 4 5 -6 7\",\"-1 -3 -6 2 4 5 7\"],[\"4\\n1 -2 3 -4\",\"-2 -4 1 3\"],[\"3\\n-5 -1 -9\",\"-5 -1 -9\"]],\"39\":[[\"abbaca\",\"ca\"],[\"azxxzy\",\"ay\"],[\"aabbcc\",\"Empty\"]],\"40\":[[\"nitin\",\"0\"],[\"ababbbabbababa\",\"3\"],[\"aab\",\"1\"]],\"41\":[[\"6 4\\n1 12 -5 -6 50 3\",\"12.75000\"],[\"1 1\\n5\",\"5.00000\"],[\"5 1\\n0 4 0 3 2\",\"4.00000\"]]}") as Record<string, Pair[]>;
const supportedLanguages = new Set(["java", "python", "c"]);
const normalize = (value: string) => value.trim().split(/\s+/).filter(Boolean).join(" ");
const firebaseKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));
const recent = new Map<string, { start: number; count: number }>();

function corsHeaders(req: Request) {
  const headers = new Headers({
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    "Vary": "Origin",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
  });
  const origin = req.headers.get("origin");
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}
function reply(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(req) });
}

const MAX_REQUEST_BYTES = 160 * 1024;
async function readJsonBody(req: Request): Promise<unknown> {
  const declaredLength = Number(req.headers.get("content-length") || 0);
  if (declaredLength > MAX_REQUEST_BYTES) throw new RangeError("Request body is too large.");

  const reader = req.body?.getReader();
  if (!reader) throw new SyntaxError("Missing request body.");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    totalBytes += value.byteLength;
    if (totalBytes > MAX_REQUEST_BYTES) {
      await reader.cancel().catch(() => undefined);
      throw new RangeError("Request body is too large.");
    }
    chunks.push(value);
  }

  const bodyBytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bodyBytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return JSON.parse(new TextDecoder().decode(bodyBytes));
}

function allowedOrigin(origin: string | null) {
  if (!origin) return true;
  return /^https:\/\/ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) || /^http:\/\/localhost(?::\d+)?$/i.test(origin);
}
async function resolveSupabaseUser(admin: any, claims: any) {
  const firebaseUid = String(claims.sub || "");
  const email = String(claims.email || "").toLowerCase();
  const displayName = String(claims.name || email.split("@")[0]);
  const avatarUrl = String(claims.picture || "");
  const { data: linked, error: linkedError } = await admin.from("profiles").select("id").eq("firebase_uid", firebaseUid).maybeSingle();
  if (linkedError) return { userId: null, error: "Could not look up your account profile." };
  if (linked?.id) return { userId: linked.id, error: null };
  let authUser: any = null;
  for (let page = 1; page <= 20 && !authUser; page++) {
    const { data: userPage, error: userListError } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (userListError) return { userId: null, error: "Could not locate your existing account." };
    const users = userPage?.users || [];
    authUser = users.find((user: any) => String(user.email || "").toLowerCase() === email) || null;
    if (users.length < 1000) break;
  }
  if (!authUser) {
    const created = await admin.auth.admin.createUser({ email, email_confirm: true, user_metadata: { full_name: displayName, avatar_url: avatarUrl } });
    if (created.error || !created.data.user) {
      // A concurrent first login may have created this email after the lookup.
      let recovered: any = null;
      for (let page = 1; page <= 20 && !recovered; page++) {
        const { data: userPage, error: listError } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
        if (listError) break;
        const users = userPage?.users || [];
        recovered = users.find((user: any) => String(user.email || "").toLowerCase() === email) || null;
        if (users.length < 1000) break;
      }
      if (!recovered) return { userId: null, error: "Could not create the account profile." };
      authUser = recovered;
    } else {
      authUser = created.data.user;
    }
  }
  const { error: profileError } = await admin.from("profiles").upsert({ id: authUser.id, display_name: displayName, avatar_url: avatarUrl, firebase_uid: firebaseUid }, { onConflict: "id" });
  if (profileError) return { userId: null, error: "Could not link your Firebase account to your profile." };
  return { userId: authUser.id, error: null };
}
async function getLeaderboardRankSummary(admin: any, userId: string, fallbackName: string, fallbackSolved: number) {
  const { data: existing, error: existingError } = await admin.from("leaderboard_stats")
    .select("user_id,display_name,solved_count")
    .eq("user_id", userId)
    .maybeSingle();
  if (existingError) return { data: null, error: "Could not load your leaderboard position." };
  let entry = existing;
  if (!entry) {
    const { data: created, error: createError } = await admin.from("leaderboard_stats")
      .upsert({ user_id: userId, display_name: fallbackName, solved_count: fallbackSolved }, { onConflict: "user_id" })
      .select("user_id,display_name,solved_count")
      .single();
    if (createError || !created) return { data: null, error: "Could not prepare your leaderboard position." };
    entry = created;
  }
  const solvedCount = Math.max(0, Number(entry.solved_count) || 0);
  const displayName = String(entry.display_name || fallbackName || "Coder");
  const [
    { count: higherScoreCount, error: higherScoreError },
    { count: earlierNameCount, error: earlierNameError },
    { count: earlierIdCount, error: earlierIdError }
  ] = await Promise.all([
    admin.from("leaderboard_stats").select("user_id", { count: "exact", head: true }).gt("solved_count", solvedCount),
    admin.from("leaderboard_stats").select("user_id", { count: "exact", head: true }).eq("solved_count", solvedCount).lt("display_name", displayName),
    admin.from("leaderboard_stats").select("user_id", { count: "exact", head: true }).eq("solved_count", solvedCount).eq("display_name", displayName).lt("user_id", userId)
  ]);
  if (higherScoreError || earlierNameError || earlierIdError) return { data: null, error: "Could not calculate your leaderboard rank." };
  return {
    data: {
      rank: 1 + (higherScoreCount || 0) + (earlierNameCount || 0) + (earlierIdCount || 0),
      score: solvedCount * 100,
      displayName,
      solvedCount
    },
    error: null
  };
}
async function buildLeaderboardPayload(admin: any, currentUserId: string | null) {
  const { data, error } = await admin.from("leaderboard_stats")
    .select("user_id,display_name,solved_count")
    .order("solved_count", { ascending: false })
    .order("display_name", { ascending: true })
    .order("user_id", { ascending: true })
    .limit(100);
  if (error) return { data: null, error: "Could not load the leaderboard." };
  const { data: privacyRows, error: privacyError } = await admin.from("profiles").select("id,hide_ranking");
  if (privacyError) return { data: null, error: "Could not load leaderboard privacy settings." };
  const hiddenUsers = new Set((privacyRows || []).filter((profile: any) => profile.hide_ranking === true).map((profile: any) => profile.id));
  const visibleRows = (data || []).filter((row: any) => !hiddenUsers.has(row.user_id));
  const rows = visibleRows.map((row: any, index: number) => ({
    rank: index + 1,
    displayName: String(row.display_name || "Coder"),
    score: Math.max(0, Number(row.solved_count) || 0) * 100,
    isCurrent: Boolean(currentUserId && row.user_id === currentUserId)
  }));
  if (!currentUserId) return { data: { rows, currentUser: null, ownPosition: null }, error: null };
  const { data: profile, error: profileError } = await admin.from("profiles")
    .select("display_name,hide_ranking")
    .eq("id", currentUserId)
    .maybeSingle();
  if (profileError) return { data: null, error: "Could not load your leaderboard identity." };
  const fallbackName = String(profile?.display_name || "Coder");
  const { data: currentUser, error: rankError } = await getLeaderboardRankSummary(admin, currentUserId, fallbackName, 0);
  if (rankError || !currentUser) return { data: null, error: rankError || "Could not calculate your rank." };
  const visible = rows.some(row => row.isCurrent);
  const ownPosition = visible || profile?.hide_ranking === true ? null : {
    rank: currentUser.rank,
    displayName: currentUser.displayName,
    score: currentUser.score,
    isCurrent: true
  };
  return {
    data: {
      rows,
      currentUser: { rank: currentUser.rank, score: currentUser.score, solvedCount: currentUser.solvedCount },
      ownPosition
    },
    error: null
  };
}
const APX_EXECUTOR_URL = "https://ap-x-code.vercel.app/api/execute";

async function executeBatch(
  language: string,
  code: string,
  tests: Pair[],
  action: "run" | "submit" | "custom",
  authorization: string,
  clientIp: string,
  requestSignal: AbortSignal
) {
  const response = await fetch(APX_EXECUTOR_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(action === "submit" && authorization ? { "Authorization": authorization } : {}),
      "x-apx-client-ip": clientIp.slice(0, 80)
    },
    body: JSON.stringify({
      action,
      language,
      code,
      cases: tests.map(([input, expected]) => ({ input, expected }))
    }),
    signal: AbortSignal.any([requestSignal, AbortSignal.timeout(180000)])
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload || !Array.isArray(payload.results) || payload.results.length !== tests.length) {
    const reason = String(payload?.error || "AP X CODE Native Runner returned an incomplete result.");
    console.warn("[judge] native execution endpoint rejected the batch", {
      status: response.status,
      language,
      action,
      reason: reason.slice(0, 300)
    });
    throw new Error(reason);
  }

  return payload.results.map((result: any, index: number) => ({
    unavailable: false,
    passed: result.passed === true,
    status: String(result.status || "Execution Error"),
    actual: typeof result.actual === "string" ? result.actual : "",
    expected: tests[index][1],
    runtimeMs: result.runtimeMs == null ? null : Number.isFinite(Number(result.runtimeMs)) ? Number(result.runtimeMs) : null,
    memoryMb: result.memoryMb == null ? null : Number.isFinite(Number(result.memoryMb)) ? Number(result.memoryMb) : null,
    compileOutput: typeof result.compileOutput === "string" ? result.compileOutput : "",
    stderr: typeof result.stderr === "string" ? result.stderr : "",
    error: null
  }));
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (!allowedOrigin(origin)) return reply(req, { error: "Origin not allowed." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
  if (req.method === "GET") {
    const requestedPublicProfile = new URL(req.url).searchParams.get("publicProfile");
    if (requestedPublicProfile) {
      const username = requestedPublicProfile.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return reply(req, { error: "Invalid profile link." }, 400);
      const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      const { data: profile, error } = await admin.from("profiles").select("id,display_name,avatar_url,username,bio,location,website_url,github_url,linkedin_url").eq("username", username).maybeSingle();
      if (error || !profile) return reply(req, { error: "Profile not found." }, 404);
      const activitySince = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();
      const [
        { count: followersCount }, { count: followingCount }, { data: solvedRows }, { count: submissionsCount },
        { count: acceptedAttempts }, { data: activityRows }, { data: recentRows },
        { count: javaCount }, { count: pythonCount }, { count: cCount }, { data: sqlSolvedRows, error: sqlProgressError }
      ] = await Promise.all([
        admin.from("profile_connections").select("follower_id", { count: "exact", head: true }).eq("following_id", profile.id),
        admin.from("profile_connections").select("following_id", { count: "exact", head: true }).eq("follower_id", profile.id),
        admin.from("submissions").select("question_id").eq("user_id", profile.id).eq("status", "accepted"),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("verdict", "Accepted"),
        admin.from("submission_history").select("created_at").eq("user_id", profile.id).gte("created_at", activitySince).order("created_at", { ascending: true }).limit(5000),
        admin.from("submission_history").select("question_id,language,verdict,passed_tests,total_tests,created_at").eq("user_id", profile.id).order("created_at", { ascending: false }).order("id", { ascending: false }).limit(12),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("language", "java"),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("language", "python"),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id).eq("language", "c"),
        admin.from("sql50_problem_progress_v3").select("question_id").eq("user_id", profile.id)
      ]);
      if (sqlProgressError) return reply(req, { error: "Could not load SQL 50 profile progress." }, 500);
      const publicSqlSolvedIds = [...new Set((sqlSolvedRows || []).map((row: any) => Number(row.question_id)))];
      const activityCounts = new Map<string, number>();
      for (const row of activityRows || []) {
        const date = new Date(row.created_at).toISOString().slice(0, 10);
        activityCounts.set(date, (activityCounts.get(date) || 0) + 1);
      }
      const activity = [...activityCounts.entries()].map(([date, count]) => ({ date, count }));
      const recentSubmissions = (recentRows || []).map((row: any) => ({
        questionId: Number(row.question_id), language: String(row.language || ""),
        verdict: String(row.verdict || ""), passedTests: Number(row.passed_tests) || 0,
        totalTests: Number(row.total_tests) || 10, createdAt: row.created_at
      }));
      let isFollowing = false, isMe = false;
      const optionalToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
      if (optionalToken && optionalToken !== (req.headers.get("apikey") || "")) {
        try {
          const claims: any = (await jwtVerify(optionalToken, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
          if (claims.email_verified === true && claims.firebase?.sign_in_provider === "google.com") {
            const account = await resolveSupabaseUser(admin, claims);
            if (account.userId) {
              isMe = String(account.userId) === String(profile.id);
              if (!isMe) {
                const { data: edge } = await admin.from("profile_connections").select("follower_id").eq("follower_id", account.userId).eq("following_id", profile.id).maybeSingle();
                isFollowing = Boolean(edge);
              }
            }
          }
        } catch { /* Public profile remains readable when an optional session is invalid. */ }
      }
      return reply(req, { profile: {
        displayName: profile.display_name || "Coder", avatarUrl: profile.avatar_url || null, username: profile.username,
        bio: profile.bio || "", location: profile.location || "", websiteUrl: profile.website_url || "",
        githubUrl: profile.github_url || "", linkedinUrl: profile.linkedin_url || "",
        followersCount: Number(followersCount) || 0, followingCount: Number(followingCount) || 0,
        solvedQuestionIds: [...new Set((solvedRows || []).map((row: any) => Number(row.question_id)))],
        solvedCount: new Set((solvedRows || []).map((row: any) => Number(row.question_id))).size,
        totalQuestions: 41, submissionsCount: Number(submissionsCount) || 0,
        acceptedAttempts: Number(acceptedAttempts) || 0, activity,
        languageCounts: { java: Number(javaCount) || 0, python: Number(pythonCount) || 0, c: Number(cCount) || 0 },
        recentSubmissions, isFollowing, isMe,
        sqlSolvedQuestionIds: publicSqlSolvedIds,
        sqlSolvedCount: publicSqlSolvedIds.length,
        hasSql50Badge: publicSqlSolvedIds.length === 50
      } });
    }
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in required." }, 401);
    let claims: any;
    try {
      claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
    } catch {
      return reply(req, { error: "Firebase session is invalid." }, 401);
    }
    const uid = String(claims.sub || "");
    const email = String(claims.email || "").toLowerCase();
    if (!uid || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") return reply(req, { error: "Verified Google sign-in required." }, 403);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(admin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);
    const { data, error } = await admin.from("submissions").select("question_id").eq("user_id", account.userId).eq("status", "accepted");
    if (error) return reply(req, { error: "Could not load saved progress." }, 500);
    const { data: sqlSolvedRows, error: sqlProgressError } = await admin.from("sql50_problem_progress_v3")
      .select("question_id")
      .eq("user_id", account.userId);
    if (sqlProgressError) return reply(req, { error: "Could not load SQL 50 progress." }, 500);
    const sqlSolvedQuestionIds = [...new Set((sqlSolvedRows || []).map((row: any) => Number(row.question_id)))];
    const { data: profile, error: profileError } = await admin.from("profiles").select("display_name,avatar_url,hide_ranking,username,bio,location,website_url,github_url,linkedin_url").eq("id", account.userId).maybeSingle();
    if (profileError) return reply(req, { error: "Could not load your profile." }, 500);
    const url = new URL(req.url);
    let timezone = url.searchParams.get("timezone") || "UTC";
    try { new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date()); }
    catch { timezone = "UTC"; }
    const since = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString();
    const [{ data: activityRows, error: activityError }, { count: totalSubmissions, error: totalCountError }, { count: acceptedAttempts, error: acceptedCountError }, { data: languageRows, error: languageError }] = await Promise.all([
      admin.from("submission_history").select("id,question_id,language,verdict,passed_tests,total_tests,created_at").eq("user_id", account.userId).gte("created_at", since).order("created_at", { ascending: false }).limit(10000),
      admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", account.userId),
      admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", account.userId).eq("verdict", "Accepted"),
      admin.from("submission_history").select("language").eq("user_id", account.userId).limit(10000)
    ]);
    if (activityError || totalCountError || acceptedCountError || languageError) return reply(req, { error: "Could not load your practice activity." }, 500);
    const dayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" });
    const dayKey = (value: Date) => {
      const parts = dayFormatter.formatToParts(value);
      const part = (type: string) => parts.find(item => item.type === type)?.value || "00";
      return part("year") + "-" + part("month") + "-" + part("day");
    };
    const shiftDay = (key: string, amount: number) => {
      const date = new Date(key + "T00:00:00.000Z");
      date.setUTCDate(date.getUTCDate() + amount);
      return date.toISOString().slice(0, 10);
    };
    const activityCounts = new Map<string, number>();
    for (const row of activityRows || []) {
      const key = dayKey(new Date(row.created_at));
      activityCounts.set(key, (activityCounts.get(key) || 0) + 1);
    }
    const activityDays = new Set(activityCounts.keys());
    const today = dayKey(new Date());
    let cursorDay = today;
    if (!activityDays.has(cursorDay)) cursorDay = shiftDay(cursorDay, -1);
    let currentStreakDays = 0;
    while (currentStreakDays < 400 && activityDays.has(cursorDay)) {
      currentStreakDays++;
      cursorDay = shiftDay(cursorDay, -1);
    }
    let bestStreakDays = 0;
    let runningStreak = 0;
    const sortedDays = [...activityDays].sort();
    let previousDay = "";
    for (const key of sortedDays) {
      runningStreak = previousDay && shiftDay(previousDay, 1) === key ? runningStreak + 1 : 1;
      bestStreakDays = Math.max(bestStreakDays, runningStreak);
      previousDay = key;
    }
    const activity = Array.from({ length: 365 }, (_, index) => {
      const date = shiftDay(today, index - 364);
      return { date, count: activityCounts.get(date) || 0 };
    });
    const displayName = String(profile?.display_name || claims.name || email.split("@")[0] || "Coder");
    let username = String(profile?.username || "");
    if (!username) {
      const base = (displayName.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 15) || "coder");
      username = base + "_" + uid.slice(-4).toLowerCase();
      const { error: usernameError } = await admin.from("profiles").update({ username }).eq("id", account.userId);
      if (usernameError) { console.error("[profile] username initialization failed", usernameError.message); username = ""; }
    }
    const [{ count: followersCount }, { count: followingCount }] = await Promise.all([
      admin.from("profile_connections").select("follower_id", { count: "exact", head: true }).eq("following_id", account.userId),
      admin.from("profile_connections").select("following_id", { count: "exact", head: true }).eq("follower_id", account.userId)
    ]);
    const solvedIds = [...new Set((data || []).map((row: any) => Number(row.question_id)).filter((id: number) => Number.isInteger(id)))];
    const languageCounts = new Map<string, number>();
    for (const row of languageRows || []) { const language = String(row.language || "unknown"); languageCounts.set(language, (languageCounts.get(language) || 0) + 1); }
    const languages = [...languageCounts.entries()].sort((a, b) => b[1] - a[1]).map(([language, submissions]) => ({ language, submissions }));
    const { data: leaderboard, error: leaderboardError } = await getLeaderboardRankSummary(admin, account.userId, displayName, solvedIds.length);
    if (leaderboardError || !leaderboard) return reply(req, { error: leaderboardError || "Could not load your rank." }, 500);
    return reply(req, {
      solved: solvedIds,
      sqlSolvedQuestionIds,
      sqlSolvedCount: sqlSolvedQuestionIds.length,
      hasSql50Badge: sqlSolvedQuestionIds.length === 50,
      displayName,
      avatarUrl: profile?.avatar_url || null,
      username: username || null,
      bio: profile?.bio || "",
      location: profile?.location || "",
      websiteUrl: profile?.website_url || "",
      githubUrl: profile?.github_url || "",
      linkedinUrl: profile?.linkedin_url || "",
      followersCount: Number(followersCount) || 0,
      followingCount: Number(followingCount) || 0,
      hideRanking: profile?.hide_ranking === true,
      leaderboard,
      currentStreakDays,
      bestStreakDays,
      totalSubmissions: Number(totalSubmissions) || 0,
      acceptedAttempts: Number(acceptedAttempts) || 0,
      languages,
      activity,
      activeDays: activity.filter((day: any) => day.count > 0).length,
      recentSubmissions: (activityRows || []).slice(0, 8).map((row: any) => ({
        id: row.id, questionId: Number(row.question_id), language: row.language,
        verdict: row.verdict, passedTests: Number(row.passed_tests) || 0,
        totalTests: Number(row.total_tests) || 10, createdAt: row.created_at
      }))
    });
  }
  if (req.method !== "POST") return reply(req, { error: "Method not allowed." }, 405);
  let body: any;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    const tooLarge = error instanceof RangeError;
    return reply(req, { error: tooLarge ? "Request body is too large." : "Invalid JSON request." }, tooLarge ? 413 : 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return reply(req, { error: "Invalid JSON request." }, 400);
  }
  const action = String(body.action || "");
  if (action === "leaderboard") {
    let currentUserId: string | null = null;
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (token && token !== (req.headers.get("apikey") || "")) {
      let claims: any;
      try {
        claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
      } catch {
        return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401);
      }
      const email = String(claims.email || "").toLowerCase();
      if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
        return reply(req, { error: "A verified Google sign-in is required." }, 403);
      }
      const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
      const account = await resolveSupabaseUser(admin, claims);
      if (account.error) return reply(req, { error: account.error }, 500);
      currentUserId = account.userId;
      const { data: payload, error: payloadError } = await buildLeaderboardPayload(admin, currentUserId);
      if (payloadError || !payload) return reply(req, { error: payloadError || "Could not load the leaderboard." }, 500);
      return reply(req, payload);
    }
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: payload, error: payloadError } = await buildLeaderboardPayload(admin, null);
    if (payloadError || !payload) return reply(req, { error: payloadError || "Could not load the leaderboard." }, 500);
    return reply(req, payload);
  }
  if (action === "history") {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in to view your submissions." }, 401);
    let claims: any;
    try {
      claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
    } catch {
      return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401);
    }
    const email = String(claims.email || "").toLowerCase();
    if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
      return reply(req, { error: "A verified Google sign-in is required." }, 403);
    }
    const questionId = Number(body.questionId);
    const offset = Number(body.offset ?? 0);
    const limit = Number(body.limit ?? 25);
    if (!Number.isInteger(questionId) || questionId < 1 || questionId > 41 ||
        !Number.isInteger(offset) || offset < 0 || offset > 10000 ||
        !Number.isInteger(limit) || limit < 1 || limit > 25) {
      return reply(req, { error: "Invalid question submission history request." }, 400);
    }
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(admin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);
    const { data, error } = await admin.from("submission_history")
      .select("id,question_id,language,source_code,verdict,passed_tests,total_tests,created_at")
      .eq("user_id", account.userId)
      .eq("question_id", questionId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) return reply(req, { error: "Could not load this question's submission history." }, 500);
    const rows = data || [];
    return reply(req, {
      questionId,
      submissions: rows,
      offset,
      limit,
      hasMore: rows.length === limit
    });
  }
  if (action === "socialSearch" || action === "socialList" || action === "socialProfile" || action === "socialFollow") {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in to use profile connections." }, 401);
    let claims: any;
    try { claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload; }
    catch { return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401); }
    const email = String(claims.email || "").toLowerCase();
    if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") return reply(req, { error: "A verified Google sign-in is required." }, 403);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(admin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);
    const publicFields = "id,display_name,avatar_url,username,bio,location,website_url,github_url,linkedin_url";
    const countsFor = async (ids: string[]) => {
      const result: Record<string, { followers: number; following: number }> = {};
      for (const id of ids) result[id] = { followers: 0, following: 0 };
      if (!ids.length) return result;
      const [{ data: followerRows }, { data: followingRows }] = await Promise.all([
        admin.from("profile_connections").select("following_id").in("following_id", ids),
        admin.from("profile_connections").select("follower_id").in("follower_id", ids)
      ]);
      for (const row of followerRows || []) if (result[row.following_id]) result[row.following_id].followers++;
      for (const row of followingRows || []) if (result[row.follower_id]) result[row.follower_id].following++;
      return result;
    };
    const decorate = async (rows: any[]) => {
      const ids = rows.map(row => String(row.id));
      const counts = await countsFor(ids);
      const { data: mine } = await admin.from("profile_connections").select("following_id").eq("follower_id", account.userId).in("following_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);
      const following = new Set((mine || []).map((row: any) => String(row.following_id)));
      return rows.map(row => ({ id: row.id, displayName: row.display_name || "Coder", avatarUrl: row.avatar_url || null, username: row.username, bio: row.bio || "", location: row.location || "", websiteUrl: row.website_url || "", githubUrl: row.github_url || "", linkedinUrl: row.linkedin_url || "", followersCount: counts[String(row.id)]?.followers || 0, followingCount: counts[String(row.id)]?.following || 0, isFollowing: following.has(String(row.id)), isMe: String(row.id) === String(account.userId) }));
    };
    if (action === "socialFollow") {
      const username = String(body.username || "").trim().toLowerCase();
      const shouldFollow = body.follow === true;
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return reply(req, { error: "Invalid username." }, 400);
      const { data: target, error: targetError } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
      if (targetError || !target) return reply(req, { error: "This profile could not be found." }, 404);
      if (String(target.id) === String(account.userId)) return reply(req, { error: "You cannot follow your own profile." }, 400);
      if (shouldFollow) {
        const { error } = await admin.from("profile_connections").upsert({ follower_id: account.userId, following_id: target.id }, { onConflict: "follower_id,following_id", ignoreDuplicates: true });
        if (error) return reply(req, { error: "Could not follow this profile." }, 500);
      } else {
        const { error } = await admin.from("profile_connections").delete().eq("follower_id", account.userId).eq("following_id", target.id);
        if (error) return reply(req, { error: "Could not update this connection." }, 500);
      }
      const counts = await countsFor([String(target.id)]);
      return reply(req, { following: shouldFollow, followersCount: counts[String(target.id)]?.followers || 0 });
    }
    if (action === "socialSearch") {
      const query = String(body.query || "").trim().toLowerCase().replace(/[^a-z0-9_ ]/g, "").slice(0, 24);
      if (query.length < 2) return reply(req, { profiles: [] });
      const pattern = "%" + query.replace(/\s+/g, "%") + "%";
      const [{ data: byName }, { data: byHandle }] = await Promise.all([
        admin.from("profiles").select(publicFields).ilike("display_name", pattern).limit(12),
        admin.from("profiles").select(publicFields).ilike("username", pattern).limit(12)
      ]);
      const unique = new Map<string, any>();
      for (const row of [...(byName || []), ...(byHandle || [])]) if (row.username) unique.set(String(row.id), row);
      const profiles = (await decorate([...unique.values()])).slice(0, 12);
      return reply(req, { profiles });
    }
    if (action === "socialProfile") {
      const username = String(body.username || "").trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(username)) return reply(req, { error: "Invalid username." }, 400);
      const { data: profile, error } = await admin.from("profiles").select(publicFields).eq("username", username).maybeSingle();
      if (error || !profile) return reply(req, { error: "Profile not found." }, 404);
      const [decorated] = await decorate([profile]);
      const [{ data: solvedRows }, { count: submissionCount }] = await Promise.all([
        admin.from("submissions").select("question_id").eq("user_id", profile.id).eq("status", "accepted"),
        admin.from("submission_history").select("id", { count: "exact", head: true }).eq("user_id", profile.id)
      ]);
      const solvedIds = [...new Set((solvedRows || []).map((row: any) => Number(row.question_id)))];
      return reply(req, { profile: { ...decorated, solvedCount: solvedIds.length, totalQuestions: 41, submissionsCount: Number(submissionCount) || 0 } });
    }
    const kind = body.kind === "following" ? "following" : "followers";
    const { data: edges, error } = await admin.from("profile_connections").select(kind === "followers" ? "follower_id,created_at" : "following_id,created_at").eq(kind === "followers" ? "following_id" : "follower_id", account.userId).order("created_at", { ascending: false }).limit(50);
    if (error) return reply(req, { error: "Could not load connections." }, 500);
    const ids = (edges || []).map((row: any) => String(kind === "followers" ? row.follower_id : row.following_id));
    if (!ids.length) return reply(req, { profiles: [] });
    const { data: rows, error: rowsError } = await admin.from("profiles").select(publicFields).in("id", ids);
    if (rowsError) return reply(req, { error: "Could not load connection profiles." }, 500);
    const order = new Map(ids.map((id, index) => [id, index]));
    const profiles = await decorate((rows || []).sort((x: any, y: any) => (order.get(String(x.id)) ?? 999) - (order.get(String(y.id)) ?? 999)));
    return reply(req, { profiles });
  }
  if (action === "privacy") {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in to update privacy settings." }, 401);
    let claims: any;
    try {
      claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
    } catch {
      return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401);
    }
    const email = String(claims.email || "").toLowerCase();
    if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
      return reply(req, { error: "A verified Google sign-in is required." }, 403);
    }
    if (typeof body.hideRanking !== "boolean") return reply(req, { error: "Invalid privacy setting." }, 400);
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(admin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);
    const { data: profile, error } = await admin.from("profiles").update({ hide_ranking: body.hideRanking }).eq("id", account.userId).select("hide_ranking").maybeSingle();
    if (error || !profile) return reply(req, { error: "Could not save your leaderboard privacy setting." }, 500);
    return reply(req, { hideRanking: profile.hide_ranking === true });
  }
  if (action === "profile") {
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    const profileIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const profileKey = profileIp + ":profile";
    const profileNow = Date.now();
    if (recent.size > 5000) {
      for (const [oldKey, oldSlot] of recent) {
        if (profileNow - oldSlot.start > 120000) recent.delete(oldKey);
      }
    }
    const profileSlot = recent.get(profileKey) || { start: profileNow, count: 0 };
    if (profileNow - profileSlot.start > 60000) {
      profileSlot.start = profileNow;
      profileSlot.count = 0;
    }
    profileSlot.count++;
    recent.set(profileKey, profileSlot);
    if (profileSlot.count > 5) return reply(req, { error: "Profile update limit reached. Try again in one minute." }, 429);
    if (displayName.length < 2 || displayName.length > 40 || /[\u0000-\u001f\u007f]/.test(displayName)) {
      return reply(req, { error: "Name must be 2–40 characters and contain no control characters." }, 400);
    }
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in before editing your profile." }, 401);
    let claims: any;
    try {
      claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
    } catch {
      return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401);
    }
    const email = String(claims.email || "").toLowerCase();
    if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") {
      return reply(req, { error: "A verified Google sign-in is required." }, 403);
    }
    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(admin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);
    const avatarDataUrl = body.avatarDataUrl;
    const removeAvatar = body.removeAvatar === true;
    if (avatarDataUrl !== undefined && removeAvatar) return reply(req, { error: "Choose a photo or reset to the Google photo, not both." }, 400);
    let avatarUpdate: string | null | undefined;
    if (avatarDataUrl !== undefined) {
      const validDataUrl = typeof avatarDataUrl === "string" &&
        avatarDataUrl.length <= 125000 &&
        new RegExp("^data:image/jpeg;base64,[A-Za-z0-9+/]+={0,2}$").test(avatarDataUrl);
      if (!validDataUrl) return reply(req, { error: "The profile image is invalid or too large." }, 400);
      let imageBytes: string;
      try { imageBytes = atob(avatarDataUrl.slice(avatarDataUrl.indexOf(",") + 1)); }
      catch { return reply(req, { error: "The profile image could not be decoded." }, 400); }
      if (imageBytes.length < 4 || imageBytes.length > 90 * 1024 ||
          imageBytes.charCodeAt(0) !== 0xff || imageBytes.charCodeAt(1) !== 0xd8 || imageBytes.charCodeAt(2) !== 0xff) {
        return reply(req, { error: "The profile image must be a valid JPG under 90 KB after compression." }, 400);
      }
      avatarUpdate = avatarDataUrl;
    } else if (removeAvatar) {
      avatarUpdate = null;
    }
    const username = typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
    const bio = typeof body.bio === "string" ? body.bio.trim() : "";
    const location = typeof body.location === "string" ? body.location.trim() : "";
    const websiteUrl = typeof body.websiteUrl === "string" ? body.websiteUrl.trim() : "";
    const githubUrl = typeof body.githubUrl === "string" ? body.githubUrl.trim() : "";
    const linkedinUrl = typeof body.linkedinUrl === "string" ? body.linkedinUrl.trim() : "";
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return reply(req, { error: "Username must be 3–20 characters using lowercase letters, numbers or underscore." }, 400);
    if (bio.length > 160 || location.length > 60) return reply(req, { error: "Bio is limited to 160 characters and location to 60." }, 400);
    const validUrl = (value: string) => { if (!value) return true; if (value.length > 200) return false; try { const parsed = new URL(value); return parsed.protocol === "https:" && Boolean(parsed.hostname); } catch { return false; } };
    if (![websiteUrl, githubUrl, linkedinUrl].every(validUrl)) return reply(req, { error: "Links must be valid HTTPS URLs." }, 400);
    const profileUpdate: Record<string, unknown> = { display_name: displayName, username, bio, location, website_url: websiteUrl || null, github_url: githubUrl || null, linkedin_url: linkedinUrl || null };
    if (avatarUpdate !== undefined) profileUpdate.avatar_url = avatarUpdate;
    const { data: profile, error: profileError } = await admin.from("profiles")
      .update(profileUpdate)
      .eq("id", account.userId)
      .select("display_name,avatar_url,username,bio,location,website_url,github_url,linkedin_url")
      .maybeSingle();
    if (profileError) return reply(req, { error: profileError.code === "23505" ? "That username is already taken. Choose another one." : "Could not save your profile changes." }, profileError.code === "23505" ? 409 : 500);
    if (!profile) return reply(req, { error: "Your profile could not be found. Sign in again." }, 404);
    return reply(req, { displayName: profile.display_name, avatarUrl: profile.avatar_url || null, username: profile.username, bio: profile.bio || "", location: profile.location || "", websiteUrl: profile.website_url || "", githubUrl: profile.github_url || "", linkedinUrl: profile.linkedin_url || "" });
  }
  if (action !== "run" && action !== "submit") return reply(req, { error: "Invalid judge action." }, 400);
  const q = Number(body.questionId);
  const language = String(body.language || "");
  const code = body.code;
  const tests = visibleTestBank[String(q)];
  if (!tests || tests.length !== 3 || !supportedLanguages.has(language) || typeof code !== "string" || !code.trim() || code.length > 20000) {
    return reply(req, { error: "Invalid question, language, or source code." }, 400);
  }
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const key = ip + ":" + action;
  const now = Date.now();
  if (recent.size > 5000) {
    for (const [oldKey, oldSlot] of recent) {
      if (now - oldSlot.start > 120000) recent.delete(oldKey);
    }
  }
  const slot = recent.get(key) || { start: now, count: 0 };
  if (now - slot.start > 60000) { slot.start = now; slot.count = 0; }
  slot.count++;
  recent.set(key, slot);
  const limit = action === "run" ? 8 : 3;
  if (slot.count > limit) return reply(req, { error: action === "run" ? "Run limit reached. Try again in one minute." : "Three submissions per minute. Try again shortly." }, 429);
  let supabaseUserId: string | null = null;
  let submissionAdmin: any = null;
  let fullTestSuite: Pair[] = tests;
  if (action === "submit") {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    if (!token || token === (req.headers.get("apikey") || "")) return reply(req, { error: "Sign in before submitting." }, 401);
    let claims: any;
    try {
      claims = (await jwtVerify(token, firebaseKeys, { issuer: "https://securetoken.google.com/ap-x-code", audience: "ap-x-code" })).payload;
    } catch {
      return reply(req, { error: "Firebase session is invalid. Sign in again." }, 401);
    }
    const email = String(claims.email || "").toLowerCase();
    if (!claims.sub || !email || claims.email_verified !== true || claims.firebase?.sign_in_provider !== "google.com") return reply(req, { error: "A verified Google sign-in is required." }, 403);
    submissionAdmin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const account = await resolveSupabaseUser(submissionAdmin, claims);
    if (account.error) return reply(req, { error: account.error }, 500);

    const { data: hiddenRows, error: hiddenError } = await submissionAdmin
      .from("hidden_judge_cases")
      .select("case_number,stdin,expected_output")
      .eq("question_id", q)
      .order("case_number", { ascending: true });
    if (hiddenError || !Array.isArray(hiddenRows) || hiddenRows.length !== 7 ||
        hiddenRows.some((row: any, index: number) =>
          Number(row.case_number) !== index + 4 ||
          typeof row.stdin !== "string" ||
          typeof row.expected_output !== "string")) {
      console.error("[judge] private hidden test suite unavailable", {
        questionId: q, reason: hiddenError?.message || "Seven ordered hidden cases were not found."
      });
      return reply(req, {
        error: "The private hidden test suite is temporarily unavailable. Your submission was not judged or saved; please retry."
      }, 503);
    }
    fullTestSuite = [
      ...tests,
      ...hiddenRows.map((row: any) => [row.stdin, row.expected_output] as Pair)
    ];
    supabaseUserId = account.userId;
  }
  const hasCustomInput = Object.prototype.hasOwnProperty.call(body, "customInput");
  const isCustomRun = action === "run" && hasCustomInput;
  if (hasCustomInput && (action !== "run" || typeof body.customInput !== "string" || body.customInput.length > 10000)) {
    return reply(req, { error: "Custom input must be text no longer than 10,000 characters." }, 400);
  }
  const selectedTests: Pair[] = isCustomRun
    ? [[body.customInput as string, ""]]
    : action === "run" ? tests : fullTestSuite;
  let results: any[];
  try {
    const authorization = req.headers.get("Authorization") || "";
    const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const executorAction = isCustomRun ? "custom" : action as "run" | "submit";
    results = await executeBatch(language, code, selectedTests, executorAction, authorization, clientIp, req.signal);
  } catch (error) {
    console.error("[judge] AP X CODE Native Runner failed", {
      questionId: q,
      language,
      reason: error instanceof Error ? error.message.slice(0, 400) : String(error).slice(0, 400)
    });
    return reply(req, {
      error: "AP X CODE Native Runner is temporarily unavailable. No verdict was recorded; please retry."
    }, 503);
  }
  const unavailableResult = results.find(result => result.unavailable);
  if (unavailableResult) {
    console.warn("[judge] execution batch unavailable", {
      questionId: q, language, status: unavailableResult.status, reason: unavailableResult.error
    });
    return reply(req, {
      error: unavailableResult.error || "The execution provider is temporarily unavailable. No verdict was recorded; please retry."
    }, 503);
  }
  const passed = results.filter(result => result.passed).length;
  const runtimeValues = results.map(result => result.runtimeMs).filter((value: any) => Number.isFinite(value));
  const memoryValues = results.map(result => result.memoryMb).filter((value: any) => Number.isFinite(value));
  const runtimeMs = runtimeValues.length ? Math.max(...runtimeValues) : null;
  const memoryMb = memoryValues.length ? Math.max(...memoryValues) : null;
  if (action === "run" && isCustomRun) {
    const result = results[0];
    return reply(req, {
      mode: "custom-run",
      result: {
        status: result.status,
        actual: result.actual,
        runtimeMs: result.runtimeMs,
        memoryMb: result.memoryMb,
        compile_output: result.compileOutput,
        stderr: result.stderr
      }
    });
  }
  if (action === "run") {
    return reply(req, {
      mode: "run", passed, total: 3,
      results: results.map((result, index) => ({
        case: index + 1, passed: result.passed, status: result.status,
        expected: result.expected, actual: result.actual,
        compile_output: result.compileOutput, stderr: result.stderr
      }))
    });
  }
  const visiblePassed = results.slice(0, 3).filter(result => result.passed).length;
  const hiddenPassed = results.slice(3).filter(result => result.passed).length;
  const accepted = results.length === 10 && passed === 10;
  const statusText = results.map(result => String(result.status || "")).join(" | ");
  const verdict = accepted ? "Accepted"
    : /Compilation Error/i.test(statusText) ? "Compilation Error"
    : /Time Limit Exceeded/i.test(statusText) ? "Time Limit Exceeded"
    : /Runtime Error/i.test(statusText) ? "Runtime Error"
    : "Wrong Answer";
  const admin = submissionAdmin;
  if (!admin || !supabaseUserId) return reply(req, { error: "Your verified account session is unavailable. Sign in again." }, 401);
  const { error: historyError } = await admin.from("submission_history").insert({
    user_id: supabaseUserId,
    question_id: q,
    language,
    source_code: code,
    verdict,
    passed_tests: passed,
    total_tests: 10
  });
  if (historyError) return reply(req, { error: "The judge finished, but your submission could not be saved. Please retry." }, 500);
  if (accepted) {
    const { error } = await admin.from("submissions").upsert({ user_id: supabaseUserId, question_id: q, language, status: "accepted" }, { onConflict: "user_id,question_id" });
    if (error) return reply(req, { error: "Your accepted submission was saved, but progress could not be updated. Refresh progress later." }, 500);
  }
  return reply(req, {
    mode: "submit", accepted, passed, total: 10,
    visiblePassed, hiddenPassed, hiddenTotal: 7,
    runtimeMs, memoryMb,
    results: results.map((result, index) => index < 3
      ? { case: index + 1, hidden: false, passed: result.passed, status: result.status, expected: result.expected, actual: result.actual, compile_output: result.compileOutput, stderr: result.stderr }
      : { case: index + 1, hidden: true, passed: result.passed, status: result.status })
  });
});
