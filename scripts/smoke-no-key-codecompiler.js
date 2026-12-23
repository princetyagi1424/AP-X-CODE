import { readFileSync } from "node:fs";

const endpoint = process.env.APX_EXECUTOR_URL || "https://ap-x-code.vercel.app/api/execute";
const appSource = readFileSync("app.js", "utf8");
const supabaseUrl = appSource.match(/const SUPABASE_URL="([^"]+)"/)?.[1];
const supabaseKey = appSource.match(/const SUPABASE_KEY="([^"]+)"/)?.[1];
if (!supabaseUrl || !supabaseKey) throw new Error("Could not read the AP X CODE Supabase public configuration.");
const problemBank = JSON.parse(readFileSync("data/problems.json", "utf8"));
const solutionBank = JSON.parse(readFileSync("data/solutions.json", "utf8"));
const problem = problemBank.problems.find((item) => item.id === 1);
const solution = solutionBank.solutions.find((item) => item.id === 1);
if (!problem || !solution) throw new Error("Question 1 smoke fixtures are missing.");

const normalize = (value) => String(value ?? "").trim().split(/\s+/).filter(Boolean).join(" ");

async function callNative(payload) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(180000)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); }
  catch { throw new Error("Native runner returned non-JSON HTTP " + response.status + ": " + raw.slice(0, 500)); }
  if (!response.ok) throw new Error("Native runner HTTP " + response.status + ": " + String(data.error || raw).slice(0, 600));
  if (data.engine !== "APX Native Judge" || !Array.isArray(data.results)) {
    throw new Error("Native runner did not identify its engine or return results: " + JSON.stringify(data).slice(0, 800));
  }
  return data;
}

for (const language of ["java", "python", "c"]) {
  const data = await callNative({
    action: "run",
    language,
    code: solution.solutions[language],
    cases: problem.samples.map((sample) => ({ input: sample.input, expected: sample.output }))
  });
  if (data.results.length !== 3 || data.results.some((item, index) =>
    item.passed !== true || normalize(item.actual) !== normalize(problem.samples[index].output))) {
    throw new Error(language + ": expected 3/3 native visible cases, got " + JSON.stringify(data.results).slice(0, 1200));
  }
  console.log("[PASS] AP X CODE Native Runner " + language + ": 3/3 visible cases");
}

const wrong = await callNative({
  action: "run",
  language: "java",
  code: 'public class Main { public static void main(String[] args) { System.out.println("wrong"); } }',
  cases: problem.samples.map((sample) => ({ input: sample.input, expected: sample.output }))
});
if (wrong.results.some((item) => item.passed === true) || wrong.results.some((item) => item.status !== "Wrong Answer")) {
  throw new Error("Native runner did not correctly classify a valid but incorrect solution.");
}
console.log("[PASS] Native Wrong Answer classification");

const decimal = await callNative({
  action: "run",
  language: "java",
  code: 'public class Main { public static void main(String[] args) { System.out.println("12.75"); } }',
  cases: Array.from({ length: 3 }, () => ({ input: "", expected: "12.75000" }))
});
if (decimal.results.some((item) => item.passed !== true)) {
  throw new Error("Native runner must accept numerically equivalent decimal output such as 12.75 and 12.75000.");
}
const wrongDecimal = await callNative({
  action: "run",
  language: "java",
  code: 'public class Main { public static void main(String[] args) { System.out.println("12.7501"); } }',
  cases: Array.from({ length: 3 }, () => ({ input: "", expected: "12.75000" }))
});
if (wrongDecimal.results.some((item) => item.passed === true)) {
  throw new Error("Native runner must reject decimal output outside the 1e-5 absolute tolerance.");
}
console.log("[PASS] Floating-point output tolerance and precision rejection");

const compileError = await callNative({
  action: "run",
  language: "java",
  code: "public class Main { public static void main(String[] args) { System.out.println( ; } }",
  cases: problem.samples.map((sample) => ({ input: sample.input, expected: sample.output }))
});
if (compileError.results.some((item) => item.status !== "Compilation Error")) {
  throw new Error("Native runner did not classify invalid Java source as Compilation Error.");
}
console.log("[PASS] Native Compilation Error classification");

const runtimeError = await callNative({
  action: "run",
  language: "java",
  code: 'public class Main { public static void main(String[] args) { throw new RuntimeException("native smoke"); } }',
  cases: problem.samples.map((sample) => ({ input: sample.input, expected: sample.output }))
});
if (runtimeError.results.some((item) => item.status !== "Runtime Error")) {
  throw new Error("Native runner did not classify a Java exception as Runtime Error.");
}
console.log("[PASS] Native Runtime Error classification");

const custom = await callNative({
  action: "custom",
  language: "python",
  code: "print(input().upper())",
  cases: [{ input: "ap_x_code_native", expected: "" }]
});
if (custom.results[0]?.status !== "Executed" || normalize(custom.results[0]?.actual) !== "AP_X_CODE_NATIVE") {
  throw new Error("Native custom stdin execution returned the wrong output.");
}
console.log("[PASS] Native custom stdin execution");

const timeoutCode = `while True:
    pass`;
const timedOut = await callNative({
  action: "custom",
  language: "python",
  code: timeoutCode,
  cases: [{ input: "", expected: "" }]
});
if (timedOut.results[0]?.status !== "Time Limit Exceeded") {
  throw new Error("Native runner did not enforce its wall-clock time limit.");
}
console.log("[PASS] Native time-limit enforcement");

const unauthorizedSubmit = await fetch(endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    action: "submit",
    language: "python",
    code: "print(1)",
    cases: Array.from({ length: 10 }, () => ({ input: "", expected: "1" }))
  }),
  signal: AbortSignal.timeout(15000)
});
if (unauthorizedSubmit.status !== 401) {
  throw new Error("Native Submit must reject requests without a verified Firebase Google token.");
}
console.log("[PASS] Native Submit rejects unauthenticated requests");



const sqlBank = JSON.parse(readFileSync("data/sql-problems.json", "utf8"));
const sqlProblem = sqlBank.problems.find((item) => item.id === 42);
if (!sqlProblem || sqlProblem.examples.length !== 1) throw new Error("SQL 50 smoke fixture must contain exactly one testcase.");
const sqlCases = [{
  input: sqlProblem.schema + "\n" + sqlProblem.examples[0].input,
  expected: sqlProblem.examples[0].output
}];
const sqlVisible = await callNative({
  action: "run",
  language: "sql",
  code: sqlProblem.solution,
  referenceSolution: sqlProblem.solution,
  cases: sqlCases
});
if (sqlVisible.results.length !== 1 || sqlVisible.results[0]?.passed !== true) {
  throw new Error("SQL Native Judge failed its single visible testcase: " + JSON.stringify(sqlVisible.results).slice(0,1200));
}
console.log("[PASS] SQL Native Judge: 1/1 testcase");

const sqlWrong = await callNative({
  action: "run",
  language: "sql",
  code: "SELECT product_id FROM Products WHERE low_fats = 'Y';",
  referenceSolution: sqlProblem.solution,
  cases: sqlCases
});
if (sqlWrong.results.length !== 1 || sqlWrong.results[0]?.passed === true || sqlWrong.results[0]?.status !== "Wrong Answer") {
  throw new Error("SQL Native Judge incorrectly accepted a wrong result set: " + JSON.stringify(sqlWrong.results).slice(0,1000));
}
console.log("[PASS] SQL Wrong Answer classification");

const sqlReadOnly = await callNative({
  action: "run",
  language: "sql",
  code: "DROP TABLE Products",
  referenceSolution: sqlProblem.solution,
  cases: sqlCases
});
if (sqlReadOnly.results.some(item => item.status !== "SQL Error")) {
  throw new Error("SQL runner must reject non-SELECT statements.");
}
console.log("[PASS] SQL read-only query enforcement");

async function callSqlEdgeJudge() {
  const response = await fetch(supabaseUrl + "/functions/v1/sql-judge", {
    method: "POST",
    headers: { "Content-Type":"application/json", "Authorization":"Bearer "+supabaseKey, "apikey":supabaseKey },
    body: JSON.stringify({ action:"run", questionId:42, code:sqlProblem.solution }),
    signal: AbortSignal.timeout(180000)
  });
  const raw = await response.text();
  let data;
  try { data=JSON.parse(raw); } catch { throw new Error("SQL Edge Judge returned non-JSON HTTP "+response.status+": "+raw.slice(0,500)); }
  if (!response.ok) throw new Error("SQL Edge Judge HTTP "+response.status+": "+String(data.error||raw).slice(0,700));
  if (data.mode!=="run" || data.total!==1 || data.passed!==1 || data.results?.length!==1) {
    throw new Error("SQL Edge-to-Native integration failed: "+JSON.stringify(data).slice(0,1000));
  }
  console.log("[PASS] Supabase SQL Edge Function -> Native Runner: 1/1 testcase");
}
if (process.env.APX_NATIVE_ONLY !== "1") await callSqlEdgeJudge();

if (process.env.APX_NATIVE_ONLY !== "1") {
async function callSupabase(language, code) {
  const response = await fetch(supabaseUrl + "/functions/v1/judge", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + supabaseKey,
      "apikey": supabaseKey
    },
    body: JSON.stringify({ action: "run", questionId: 1, language, code }),
    signal: AbortSignal.timeout(180000)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); }
  catch { throw new Error("Supabase judge returned non-JSON HTTP " + response.status + ": " + raw.slice(0, 400)); }
  if (!response.ok) throw new Error("Supabase judge HTTP " + response.status + ": " + String(data.error || raw).slice(0, 600));
  return data;
}

for (const language of ["java", "python", "c"]) {
  const data = await callSupabase(language, solution.solutions[language]);
  if (data.mode !== "run" || data.total !== 3 || data.passed !== 3 ||
      !Array.isArray(data.results) || data.results.length !== 3 ||
      data.results.some((item, index) => item.passed !== true ||
        normalize(item.actual) !== normalize(problem.samples[index].output))) {
    throw new Error(language + ": AP X CODE Supabase-to-native integration failed: " + JSON.stringify(data).slice(0, 1200));
  }
  console.log("[PASS] Supabase -> AP X CODE Native Runner " + language + ": 3/3");
}

console.log("AP X CODE Native Judge integration passed for Java, Python 3 and C, plus wrong-answer, compile-error, runtime-error, custom-input, timeout and auth paths.");
}

