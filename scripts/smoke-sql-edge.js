import { readFileSync } from "node:fs";

const appSource = readFileSync("app.js", "utf8");
const supabaseUrl = appSource.match(/const SUPABASE_URL="([^"]+)"/)?.[1];
const supabaseKey = appSource.match(/const SUPABASE_KEY="([^"]+)"/)?.[1];
if (!supabaseUrl || !supabaseKey) throw new Error("AP X CODE public Supabase configuration was not found.");

const bank = JSON.parse(readFileSync("data/sql-problems.json", "utf8"));
const problem = bank.problems.find((item) => item.id === 42);
if (!problem || problem.examples.length !== 3) throw new Error("SQL 50 Q42 smoke fixture is missing.");

const endpoint = supabaseUrl + "/functions/v1/sql-judge";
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
if (correct.data.mode !== "run" || correct.data.total !== 3 || correct.data.passed !== 3 ||
    !Array.isArray(correct.data.results) || correct.data.results.length !== 3 ||
    correct.data.results.some((result) => result.passed !== true)) {
  throw new Error("SQL Edge Run did not pass all three visible cases: " + JSON.stringify(correct.data).slice(0,1200));
}
console.log("[PASS] SQL Edge -> Vercel Native Runner: 3/3 visible cases");

const wrong = await callJudge({
  action: "run",
  questionId: problem.id,
  code: "SELECT name,salary FROM Employees WHERE salary > 1000000 ORDER BY salary DESC,name;"
});
if (!wrong.response.ok || wrong.data.passed !== 0 || wrong.data.results?.some((result) => result.passed === true)) {
  throw new Error("SQL Edge accepted a deliberately wrong query: " + JSON.stringify(wrong.data).slice(0,1000));
}
console.log("[PASS] SQL Edge rejects wrong result sets");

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
