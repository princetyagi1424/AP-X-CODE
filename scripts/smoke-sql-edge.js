import { readFileSync } from "node:fs";

// Git-connected production deployments can still be switching aliases immediately after a push.
await new Promise((resolve) => setTimeout(resolve, 30000));

const appSource = readFileSync("app.js", "utf8");
const supabaseUrl = appSource.match(/const SUPABASE_URL="([^"]+)"/)?.[1];
const supabaseKey = appSource.match(/const SUPABASE_KEY="([^"]+)"/)?.[1];
if (!supabaseUrl || !supabaseKey) throw new Error("AP X CODE public Supabase configuration was not found.");

const bank = JSON.parse(readFileSync("data/sql-problems.json", "utf8"));
const problem = bank.problems.find((item) => item.id === 42);
if (!problem || problem.examples.length !== 1) throw new Error("SQL 50 Q42 one-testcase smoke fixture is missing.");

const endpoint = supabaseUrl + "/functions/v1/sql-judge";
for (const origin of [
  "https://ap-x-code.vercel.app",
  "https://ap-x-code.pages.dev",
  "https://preview.ap-x-code.pages.dev"
]) {
  const preflight = await fetch(endpoint, {
    method: "OPTIONS",
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "authorization,apikey,content-type"
    }
  });
  const allowedHeaders = (preflight.headers.get("access-control-allow-headers") || "").toLowerCase();
  if (!preflight.ok || preflight.headers.get("access-control-allow-origin") !== origin ||
      !allowedHeaders.includes("authorization") || !allowedHeaders.includes("apikey")) {
    throw new Error("SQL Edge browser CORS preflight failed for " + origin + ": HTTP " + preflight.status);
  }
  console.log("[PASS] SQL Edge browser CORS: " + origin);
}

async function callJudge(body, timeoutMs = 120000) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "apikey": supabaseKey },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); }
  catch { throw new Error("SQL Edge returned non-JSON HTTP " + response.status + ": " + raw.slice(0,500)); }
  return { response, data };
}

const correct = await callJudge({
  action: "run",
  questionId: problem.id,
  code: problem.starterCode + problem.solution
});
if (!correct.response.ok) throw new Error("SQL Edge Run failed HTTP " + correct.response.status + ": " + JSON.stringify(correct.data));
if (correct.data.mode !== "run" || correct.data.total !== 1 || correct.data.passed !== 1 ||
    !Array.isArray(correct.data.results) || correct.data.results.length !== 1 ||
    correct.data.results.some((result) => result.passed !== true)) {
  throw new Error("SQL Edge Run did not pass its single testcase: " + JSON.stringify(correct.data).slice(0,1200));
}
console.log("[PASS] SQL Edge -> Vercel Native Runner: 1/1 testcase");

const wrong = await callJudge({
  action: "run",
  questionId: problem.id,
  code: "SELECT product_id FROM Products WHERE low_fats = 'Y';"
});
if (!wrong.response.ok || wrong.data.passed !== 0 || wrong.data.results?.some((result) => result.passed === true)) {
  throw new Error("SQL Edge accepted a deliberately wrong query: " + JSON.stringify(wrong.data).slice(0,1000));
}
console.log("[PASS] SQL Edge rejects wrong result sets");

// Q87 is the one SQL 50 mutation exercise. This checks that judgeMode/postQuery
// survive the Edge Function -> Vercel API -> isolated SQLite runner hand-off.
const mutation = bank.problems.find((item) => item.id === 87);
if (!mutation || mutation.judgeMode !== "mutation" || !mutation.postQuery) {
  throw new Error("SQL 50 Q87 mutation smoke fixture is missing.");
}
const mutationRun = await callJudge({
  action: "run",
  questionId: mutation.id,
  code: mutation.starterCode + mutation.solution
});
if (!mutationRun.response.ok || mutationRun.data.total !== 1 || mutationRun.data.passed !== 1 ||
    mutationRun.data.results?.length !== 1 || mutationRun.data.results[0]?.passed !== true) {
  throw new Error("SQL Edge Q87 DELETE mutation run failed: " + JSON.stringify(mutationRun.data).slice(0,1200));
}
console.log("[PASS] SQL Edge -> API -> SQLite mutation path: Q87 1/1 testcase");

for (const action of ["submit", "progress"]) {
  const unauth = await callJudge(action === "submit"
    ? { action, questionId: problem.id, code: problem.solution }
    : { action }, 15000);
  if (unauth.response.status !== 401) {
    throw new Error("SQL Edge " + action + " must require verified Google authentication; received HTTP " + unauth.response.status);
  }
  console.log("[PASS] SQL Edge " + action + " requires verified Google sign-in");
}

console.log("AP X CODE SQL 50 Edge integration smoke passed.");
