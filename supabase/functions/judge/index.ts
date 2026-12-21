import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@5.9.6";

type Pair = [string, string];
const visibleTestBank = JSON.parse("{\"1\":[[\"5\\n0 1 0 3 12\",\"1 3 12 0 0\"],[\"6\\n0 0 1 0 2 0\",\"1 2 0 0 0 0\"],[\"4\\n1 0 2 0\",\"1 2 0 0\"]],\"2\":[[\"6\\n12 35 1 10 34 1\",\"34\"],[\"5\\n5 5 4 4 3\",\"4\"],[\"2\\n1 2\",\"1\"]],\"3\":[[\"8\\n4 3 2 7 8 2 3 1\",\"2 3\"],[\"6\\n1 1 2 2 3 3\",\"1 2 3\"],[\"5\\n1 2 3 4 5\",\"-1\"]],\"4\":[[\"7 3\\n1 2 3 4 5 6 7\",\"5 6 7 1 2 3 4\"],[\"5 7\\n1 2 3 4 5\",\"4 5 1 2 3\"],[\"4 0\\n1 2 3 4\",\"1 2 3 4\"]],\"5\":[[\"leetcode\",\"l\"],[\"loveleetcode\",\"v\"],[\"aabb\",\"-1\"]],\"6\":[[\"Hello World\",\"3 7\"],[\"AEIOUxyz\",\"5 3\"],[\"rhythm\",\"0 6\"]],\"7\":[[\"A man, a plan, a canal: Panama\",\"true\"],[\"race a car\",\"false\"],[\"Madam\",\"true\"]],\"8\":[[\"xyzzaz\",\"1\"],[\"aababcabc\",\"4\"],[\"abcabc\",\"4\"]],\"9\":[[\"38\",\"2\"],[\"0\",\"0\"],[\"9\",\"9\"]],\"10\":[[\"5\",\"120\"],[\"0\",\"1\"],[\"1\",\"1\"]],\"11\":[[\"81\",\"true\"],[\"45\",\"false\"],[\"1\",\"true\"]],\"12\":[[\"5\\n1 2 2 4 5\",\"true\"],[\"4\\n1 3 2 4\",\"false\"],[\"1\\n5\",\"true\"]],\"13\":[[\"hello\",\"holle\"],[\"leetcode\",\"leotcede\"],[\"aA\",\"Aa\"]],\"14\":[[\"ab#c\\nad#c\",\"true\"],[\"ab##\\nc#d#\",\"true\"],[\"a#c\\nb\",\"false\"]],\"15\":[[\"()[]{}\",\"true\"],[\"(]\",\"false\"],[\"([])\",\"true\"]],\"16\":[[\"abbaca\",\"ca\"],[\"azxxzy\",\"ay\"],[\"s\",\"s\"]],\"17\":[[\"5\\n5 2 C D +\",\"30\"],[\"4\\n5 -2 4 C\",\"3\"],[\"1\\n10\",\"10\"]],\"18\":[[\"(1+(2*3)+((8)/4))+1\",\"3\"],[\"(1)+((2))+(((3)))\",\"3\"],[\"1+(2*3)/(2-1)\",\"1\"]],\"19\":[[\"8\\n73 74 75 71 69 72 76 73\",\"1 1 4 2 1 1 0 0\"],[\"4\\n30 40 50 60\",\"1 1 1 0\"],[\"3\\n30 60 90\",\"1 1 0\"]],\"20\":[[\"4\\n4 5 2 25\",\"5 25 25 -1\"],[\"5\\n13 7 6 12 10\",\"-1 12 12 -1 -1\"],[\"1\\n5\",\"-1\"]],\"21\":[[\"4\\n4 8 5 2\",\"2 5 2 -1\"],[\"4\\n1 3 2 4\",\"-1 2 -1 -1\"],[\"1\\n5\",\"-1\"]],\"22\":[[\"6 3\\n2 1 5 1 3 2\",\"9\"],[\"5 2\\n-1 -2 -3 -4 -5\",\"-3\"],[\"3 1\\n5 -1 4\",\"5\"]],\"23\":[[\"7 4\\n1 2 1 3 4 2 3\",\"3 4 4 3\"],[\"5 3\\n1 1 1 1 1\",\"1 1 1\"],[\"3 1\\n5 5 2\",\"1 1 1\"]],\"24\":[[\"9\\n1 8 6 2 5 4 8 3 7\",\"49\"],[\"2\\n1 1\",\"1\"],[\"4\\n1 1 1 1\",\"3\"]],\"25\":[[\"4 9\\n2 7 11 15\",\"0 1\"],[\"3 6\\n3 2 4\",\"1 2\"],[\"2 6\\n3 3\",\"0 1\"]],\"26\":[[\"4 5\\n1 3 5 6\",\"2\"],[\"4 2\\n1 3 5 6\",\"1\"],[\"4 7\\n1 3 5 6\",\"4\"]],\"27\":[[\"6 8\\n5 7 7 8 8 10\",\"3 4\"],[\"6 6\\n5 7 7 8 8 10\",\"-1 -1\"],[\"0 0\\n\",\"-1 -1\"]],\"28\":[[\"5 5\\n2 3 4 7 11\",\"9\"],[\"4 2\\n1 2 3 4\",\"6\"],[\"1 1\\n2\",\"1\"]],\"29\":[[\"4\\n1 2 3 4\",\"2 3 4\"],[\"1\\n9\",\"Empty\"],[\"2\\n1 2\",\"2\"]],\"30\":[[\"5\\n10 20 30 40 50\",\"5\"],[\"0\",\"0\"],[\"1\\n7\",\"1\"]],\"31\":[[\"3 9\\n1 2 3\",\"9 1 2 3\"],[\"0 7\",\"7\"],[\"1 5\\n9\",\"5 9\"]],\"32\":[[\"4 1\\n3 2 0 -4\",\"true\"],[\"3 -1\\n1 2 3\",\"false\"],[\"1 0\\n5\",\"true\"]],\"33\":[[\"5\\n1 2 3 4 5\",\"5 4 3 2 1\"],[\"0\\n\",\"Empty\"],[\"1\\n7\",\"7\"]],\"34\":[[\"526\",\"true\"],[\"1800\",\"false\"],[\"0\",\"true\"]],\"35\":[[\"5 3\\n10 20 30 40 50\",\"10 20 40 50\"],[\"1 1\\n9\",\"Empty\"],[\"4 1\\n1 2 3 4\",\"2 3 4\"]],\"36\":[[\"abcabcbb\",\"3\"],[\"bbbbb\",\"1\"],[\"pwwkew\",\"3\"]],\"37\":[[\"5\\n0 1 3 4\",\"2\"],[\"3\\n0 1\",\"2\"],[\"1\\n\",\"0\"]],\"38\":[[\"7\\n-1 2 -3 4 5 -6 7\",\"-1 -3 -6 2 4 5 7\"],[\"4\\n1 -2 3 -4\",\"-2 -4 1 3\"],[\"3\\n-5 -1 -9\",\"-5 -1 -9\"]],\"39\":[[\"abbaca\",\"ca\"],[\"azxxzy\",\"ay\"],[\"aabbcc\",\"Empty\"]],\"40\":[[\"nitin\",\"0\"],[\"ababbbabbababa\",\"3\"],[\"aab\",\"1\"]],\"41\":[[\"6 4\\n1 12 -5 -6 50 3\",\"12.75000\"],[\"1 1\\n5\",\"5.00000\"],[\"5 1\\n0 4 0 3 2\",\"4.00000\"]]}") as Record<string, Pair[]>;
const langIds: Record<string, number> = { java: 62, python: 71, c: 50 };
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
  const rows = (data || []).map((row: any, index: number) => ({
    rank: index + 1,
    displayName: String(row.display_name || "Coder"),
    score: Math.max(0, Number(row.solved_count) || 0) * 100,
    isCurrent: Boolean(currentUserId && row.user_id === currentUserId)
  }));
  if (!currentUserId) return { data: { rows, currentUser: null, ownPosition: null }, error: null };
  const { data: profile, error: profileError } = await admin.from("profiles")
    .select("display_name")
    .eq("id", currentUserId)
    .maybeSingle();
  if (profileError) return { data: null, error: "Could not load your leaderboard identity." };
  const fallbackName = String(profile?.display_name || "Coder");
  const { data: currentUser, error: rankError } = await getLeaderboardRankSummary(admin, currentUserId, fallbackName, 0);
  if (rankError || !currentUser) return { data: null, error: rankError || "Could not calculate your rank." };
  const visible = rows.some(row => row.isCurrent);
  const ownPosition = visible ? null : {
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
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const transientRunnerStatuses = new Set([408, 425, 429, 500, 502, 503, 504]);

function unavailableExecution(status: string, expected: string, error: string) {
  return {
    unavailable: true, passed: false, status, actual: "", expected,
    compileOutput: "", stderr: "", error
  };
}

const JUDGE0_BASE = "https://ce.judge0.com";
const judgeStatusLabels: Record<number, string> = {
  1: "In Queue", 2: "Processing", 3: "Accepted", 4: "Wrong Answer",
  5: "Time Limit Exceeded", 6: "Compilation Error", 7: "Runtime Error (SIGSEGV)",
  8: "Runtime Error (SIGXFSZ)", 9: "Runtime Error (SIGFPE)", 10: "Runtime Error (SIGABRT)",
  11: "Runtime Error (NZEC)", 12: "Runtime Error (Other)", 13: "Internal Error", 14: "Exec Format Error"
};

async function executeJudge0(language: string, code: string, input: string, expected: string) {
  // Keep the original no-key Judge0 CE single-submission flow. The public batch
  // endpoint is currently returning 502, and api.judge0.com no longer resolves.
  const endpoint = JUDGE0_BASE + "/submissions/?base64_encoded=false&wait=false";
  let submission: any = null;
  let lastFailure = "The public execution runner did not accept the request.";

  for (let attempt = 0; attempt < 2; attempt++) {
    let response: Response;
    try {
      response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          language_id: langIds[language],
          source_code: code,
          stdin: input,
          cpu_time_limit: 2,
          cpu_extra_time: 1,
          wall_time_limit: 4,
          memory_limit: 128000,
          stack_limit: 64000,
          max_file_size: 1024
        }),
        signal: AbortSignal.timeout(8000)
      });
    } catch (error) {
      lastFailure = error instanceof Error ? error.message : String(error);
      console.warn("[judge0] single submission request failed", {
        language, attempt: attempt + 1, message: lastFailure
      });
      if (attempt < 1) {
        await wait(450 * (attempt + 1));
        continue;
      }
      return unavailableExecution(
        "Runner connection failed", expected,
        "The free execution runner could not be reached. No verdict was recorded; please retry."
      );
    }

    if (response.ok) {
      submission = await response.json().catch(() => null);
      if (submission && typeof submission === "object" &&
          (typeof submission.token === "string" || submission.status?.id >= 3)) {
        break;
      }
      lastFailure = "The runner returned an incomplete submission response.";
      console.warn("[judge0] single submission response was incomplete", { language });
      if (attempt < 1) {
        await wait(450 * (attempt + 1));
        continue;
      }
      return unavailableExecution("Invalid runner response", expected, lastFailure);
    }

    const responseBody = (await response.text().catch(() => "")).slice(0, 240);
    lastFailure = "HTTP " + response.status;
    console.warn("[judge0] single submission rejected", {
      httpStatus: response.status, language, attempt: attempt + 1, response: responseBody
    });

    if (response.status !== 502 && transientRunnerStatuses.has(response.status) && attempt < 1) {
      const retryHeader = response.headers.get("retry-after");
      const retrySeconds = retryHeader ? Number(retryHeader) : NaN;
      const retryDate = retryHeader && !Number.isFinite(retrySeconds)
        ? Date.parse(retryHeader) - Date.now()
        : NaN;
      const retryAfter = Number.isFinite(retrySeconds) && retrySeconds > 0
        ? retrySeconds * 1000
        : retryDate > 0 ? retryDate : 0;
      const delay = retryAfter > 0
        ? Math.min(3000, retryAfter)
        : Math.min(2200, 500 * (2 ** attempt));
      await wait(delay);
      continue;
    }

    const message = response.status === 429
      ? "The free execution runner rate limit was reached. Wait a few seconds and retry."
      : response.status === 503
        ? "The free execution runner queue is currently full. Wait a few seconds and retry."
        : "The execution runner rejected the request (" + lastFailure + "). Please retry.";
    return unavailableExecution("Runner HTTP " + response.status, expected, message);
  }

  if (!submission) {
    return unavailableExecution("Runner unavailable", expected, lastFailure);
  }

  let result: any = submission;
  if (result.token && (result.status?.id === 1 || result.status?.id === 2)) {
    const deadline = Date.now() + 14000;
    let pollDelay = 400;

    while (Date.now() < deadline &&
           (result.status?.id === 1 || result.status?.id === 2)) {
      await wait(pollDelay);
      let poll: Response;
      try {
        poll = await fetch(
          JUDGE0_BASE + "/submissions/" + encodeURIComponent(result.token) + "?base64_encoded=false",
          { signal: AbortSignal.timeout(5000) }
        );
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.warn("[judge0] single status poll failed", { language, message });
        pollDelay = Math.min(1100, Math.round(pollDelay * 1.35));
        continue;
      }

      if (!poll.ok) {
        const responseBody = (await poll.text().catch(() => "")).slice(0, 200);
        console.warn("[judge0] single status poll rejected", {
          httpStatus: poll.status, language, response: responseBody
        });
        if (transientRunnerStatuses.has(poll.status)) {
          pollDelay = Math.min(1100, Math.round(pollDelay * 1.35));
          continue;
        }
        return unavailableExecution(
          "Runner poll HTTP " + poll.status, expected,
          "The execution runner could not return the result. No verdict was recorded; please retry."
        );
      }

      const polled = await poll.json().catch(() => null);
      if (polled?.status) result = polled;
      pollDelay = Math.min(1000, Math.round(pollDelay * 1.25));
    }
  }

  const statusId = Number(result.status?.id);
  if (!Number.isFinite(statusId) || statusId === 1 || statusId === 2) {
    return unavailableExecution(
      "Execution pending", expected,
      "The free execution runner is taking longer than expected. No verdict was recorded; please retry."
    );
  }

  const actual = typeof result.stdout === "string" ? result.stdout : "";
  const timeSeconds = result.time == null ? null : Number(result.time);
  const memoryKb = result.memory == null ? null : Number(result.memory);
  return {
    unavailable: false,
    passed: statusId === 3 && normalize(actual) === normalize(expected),
    status: judgeStatusLabels[statusId] || result.status?.description || "Finished",
    actual,
    expected,
    runtimeMs: Number.isFinite(timeSeconds) ? Math.max(0, Math.round(timeSeconds * 1000)) : null,
    memoryMb: Number.isFinite(memoryKb) ? Math.round(memoryKb / 1024 * 10) / 10 : null,
    compileOutput: result.compile_output || "",
    stderr: result.stderr || "",
    error: null
  };
}

const TIO_RUN_URL = "https://tio.run/cgi-bin/run/api/no-cache/";
const tioLanguageIds: Record<string, string> = {
  java: "java-jdk",
  python: "python3",
  c: "c-gcc"
};

async function deflateRawBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([input as unknown as BlobPart]).stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  const compressed = await new Response(stream).arrayBuffer();
  return new Uint8Array(compressed);
}

async function executeTio(language: string, code: string, input: string, expected: string) {
  const tioLanguage = tioLanguageIds[language];
  if (!tioLanguage) {
    return unavailableExecution("TIO language unavailable", expected, "The backup runner does not support this language.");
  }

  try {
    const encoder = new TextEncoder();
    const codeBytes = encoder.encode(code);
    const inputBytes = encoder.encode(input);
    const requestText =
      "Vlang\x001\x00" + tioLanguage + "\x00" +
      "F.code.tio\x00" + codeBytes.byteLength + "\x00" + code +
      "F.input.tio\x00" + inputBytes.byteLength + "\x00" + input +
      "Vargs\x000\x00R";
    const payload = await deflateRawBytes(encoder.encode(requestText));
    const response = await fetch(TIO_RUN_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
        "Accept": "*/*"
      },
      body: payload,
      signal: AbortSignal.timeout(25000)
    });

    const responseBytes = new Uint8Array(await response.arrayBuffer());
    if (!response.ok) {
      const detail = new TextDecoder().decode(responseBytes).slice(0, 240);
      return unavailableExecution(
        "TIO HTTP " + response.status,
        expected,
        "The backup execution runner rejected the request (HTTP " + response.status + "). " + detail
      );
    }

    // TIO prefixes stdout and stderr with the same 16-byte random separator.
    if (responseBytes.length <= 16) {
      return unavailableExecution(
        "TIO empty response",
        expected,
        "The backup runner returned an incomplete response. No verdict was recorded."
      );
    }

    const decoder = new TextDecoder();
    const separator = decoder.decode(responseBytes.subarray(0, 16));
    const responseText = decoder.decode(responseBytes);
    const fields = responseText.slice(16).split(separator);
    const actual = fields[0] || "";
    const diagnostics = fields.slice(1).join("\n");
    const exitMatch = diagnostics.match(/Exit code:\s*(-?\d+)/i);
    if (!exitMatch) {
      console.warn("[tio] response had no exit code", {
        language, responseBytes: responseBytes.length,
        diagnosticLength: diagnostics.length
      });
      return unavailableExecution(
        "TIO incomplete result",
        expected,
        "The backup runner did not return a process exit code. No verdict was recorded."
      );
    }

    const exitCode = Number(exitMatch[1]);
    if (!Number.isInteger(exitCode)) {
      return unavailableExecution(
        "TIO invalid exit code",
        expected,
        "The backup runner returned an invalid process status. No verdict was recorded."
      );
    }

    const passed = exitCode === 0 && normalize(actual) === normalize(expected);
    const compileError = exitCode !== 0 &&
      /(?:\berror:|\bfatal error:|\bSyntaxError\b|\bIndentationError\b|\bCompilation failed\b|\bcannot find symbol\b|\bunresolved reference\b|\bdoes not exist\b)/i.test(diagnostics);
    const status = exitCode === 124
      ? "Time Limit Exceeded"
      : exitCode === 0
        ? (expected.length === 0 ? "Executed" : passed ? "Accepted" : "Wrong Answer")
        : compileError ? "Compilation Error" : "Runtime Error";
    const timeMatch = diagnostics.match(/Real time:\s*([\d.]+)\s*s/i);
    const seconds = timeMatch ? Number(timeMatch[1]) : NaN;

    return {
      unavailable: false,
      passed,
      status,
      actual,
      expected,
      runtimeMs: Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1000)) : null,
      memoryMb: null,
      compileOutput: compileError ? diagnostics.slice(0, 12000) : "",
      stderr: exitCode !== 0 && !compileError ? diagnostics.slice(0, 12000) : "",
      error: null
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn("[tio] execution request failed", { language, message });
    return unavailableExecution(
      "TIO connection failed",
      expected,
      "The backup execution runner could not be reached. No verdict was recorded."
    );
  }
}

async function executeOne(language: string, code: string, input: string, expected: string) {
  const primary = await executeJudge0(language, code, input, expected);
  if (!primary.unavailable) return primary;

  console.warn("[judge] primary runner unavailable; switching to TIO", {
    language, status: primary.status
  });
  const backup = await executeTio(language, code, input, expected);
  if (!backup.unavailable) return backup;

  console.error("[judge] both execution providers unavailable", {
    language, primaryStatus: primary.status, backupStatus: backup.status
  });
  return unavailableExecution(
    "All runners unavailable",
    expected,
    "The primary and backup code execution services are temporarily unavailable. No verdict was recorded; please retry."
  );
}

async function executeBatch(language: string, code: string, tests: Pair[]) {
  const results: any[] = [];
  // Run only two cases together to avoid overwhelming the shared free CE queue.
  // Stop immediately on an upstream failure; a partial suite is never a verdict.
  for (let index = 0; index < tests.length; index += 2) {
    const batch = tests.slice(index, index + 2);
    const completed = await Promise.all(
      batch.map(([input, expected]) => executeOne(language, code, input, expected))
    );
    results.push(...completed);
    if (completed.some(result => result.unavailable)) break;
  }
  return results;
}
Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (!allowedOrigin(origin)) return reply(req, { error: "Origin not allowed." }, 403);
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
  if (req.method === "GET") {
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
    const { data: profile, error: profileError } = await admin.from("profiles").select("display_name,avatar_url").eq("id", account.userId).maybeSingle();
    if (profileError) return reply(req, { error: "Could not load your profile." }, 500);
    const url = new URL(req.url);
    let timezone = url.searchParams.get("timezone") || "UTC";
    try { new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date()); }
    catch { timezone = "UTC"; }
    const since = new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString();
    const { data: activityRows, error: activityError } = await admin.from("submission_history")
      .select("created_at")
      .eq("user_id", account.userId)
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(2000);
    if (activityError) return reply(req, { error: "Could not load your activity streak." }, 500);
    const dayFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" });
    const dayKey = (value: Date) => {
      const parts = dayFormatter.formatToParts(value);
      const part = (type: string) => parts.find(item => item.type === type)?.value || "00";
      return part("year") + "-" + part("month") + "-" + part("day");
    };
    const activityDays = new Set((activityRows || []).map((row: any) => dayKey(new Date(row.created_at))));
    const shiftDay = (key: string, amount: number) => {
      const date = new Date(key + "T00:00:00.000Z");
      date.setUTCDate(date.getUTCDate() + amount);
      return date.toISOString().slice(0, 10);
    };
    let cursorDay = dayKey(new Date());
    if (!activityDays.has(cursorDay)) cursorDay = shiftDay(cursorDay, -1);
    let currentStreakDays = 0;
    while (currentStreakDays < 400 && activityDays.has(cursorDay)) {
      currentStreakDays++;
      cursorDay = shiftDay(cursorDay, -1);
    }
    const displayName = String(profile?.display_name || claims.name || email.split("@")[0] || "Coder");
    const solvedIds = [...new Set((data || []).map((row: any) => Number(row.question_id)).filter((id: number) => Number.isInteger(id)))];
    const { data: leaderboard, error: leaderboardError } = await getLeaderboardRankSummary(admin, account.userId, displayName, solvedIds.length);
    if (leaderboardError || !leaderboard) return reply(req, { error: leaderboardError || "Could not load your rank." }, 500);
    return reply(req, {
      solved: solvedIds,
      displayName,
      avatarUrl: profile?.avatar_url || null,
      leaderboard,
      currentStreakDays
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
    const profileUpdate: Record<string, unknown> = { display_name: displayName };
    if (avatarUpdate !== undefined) profileUpdate.avatar_url = avatarUpdate;
    const { data: profile, error: profileError } = await admin.from("profiles")
      .update(profileUpdate)
      .eq("id", account.userId)
      .select("display_name,avatar_url")
      .maybeSingle();
    if (profileError) return reply(req, { error: "Could not save your profile changes." }, 500);
    if (!profile) return reply(req, { error: "Your profile could not be found. Sign in again." }, 404);
    return reply(req, { displayName: profile.display_name, avatarUrl: profile.avatar_url || null });
  }
  if (action !== "run" && action !== "submit") return reply(req, { error: "Invalid judge action." }, 400);
  const q = Number(body.questionId);
  const language = String(body.language || "");
  const code = body.code;
  const tests = visibleTestBank[String(q)];
  if (!tests || tests.length !== 3 || !langIds[language] || typeof code !== "string" || !code.trim() || code.length > 20000) {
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
    results = await executeBatch(language, code, selectedTests);
  } catch {
    return reply(req, { error: "Execution service connection failed. Please retry." }, 502);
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
