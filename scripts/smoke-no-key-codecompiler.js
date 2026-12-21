import { readFileSync } from "node:fs";
const endpoint = "https://tio.run/cgi-bin/run/api/no-cache/";
const smokeInput = "AP_X_CODE_SMOKE";
const timeoutMs = 45000;

const checks = [
  {
    language: "python3",
    code: "import sys\nprint(sys.stdin.readline().strip())"
  },
  {
    language: "java-jdk",
    code: "import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner scanner = new Scanner(System.in);\n    System.out.println(scanner.nextLine());\n  }\n}"
  },
  {
    language: "c-gcc",
    code: "#include <stdio.h>\nint main(void) { char value[128]; if (scanf(\"%127s\", value) == 1) puts(value); return 0; }"
  }
];

const encoder = new TextEncoder();
const normalize = (value) => String(value ?? "").trim().split(/\s+/).filter(Boolean).join(" ");

async function deflateRaw(inputBytes) {
  const stream = new Blob([inputBytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function execute(language, code, input) {
  const codeBytes = encoder.encode(code);
  const inputBytes = encoder.encode(input);
  const requestText =
    "Vlang\x001\x00" + language + "\x00" +
    "F.code.tio\x00" + codeBytes.byteLength + "\x00" + code +
    "F.input.tio\x00" + inputBytes.byteLength + "\x00" + input +
    "Vargs\x000\x00R";
  const payload = await deflateRaw(encoder.encode(requestText));

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8", "Accept": "*/*" },
    body: payload,
    signal: AbortSignal.timeout(timeoutMs)
  });

  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!response.ok) {
    const message = new TextDecoder().decode(bytes).slice(0, 500);
    throw new Error(language + ": TIO HTTP " + response.status + " " + message);
  }
  if (bytes.length <= 16) {
    throw new Error(language + ": TIO returned an empty or truncated response (" + bytes.length + " bytes).");
  }

  const separator = new TextDecoder().decode(bytes.slice(0, 16));
  const responseText = new TextDecoder().decode(bytes);
  const fields = responseText.slice(16).split(separator);
  return { stdout: fields[0] ?? "", diagnostics: fields.slice(1).join("\n"), rawBytes: bytes.length };
}

for (const item of checks) {
  const result = await execute(item.language, item.code, smokeInput);
  if (normalize(result.stdout) !== smokeInput) {
    throw new Error(item.language + ": output mismatch. " + JSON.stringify(result));
  }
  const nonZeroExit = result.diagnostics.match(/Exit code:\s*(-?\d+)/i);
  if (nonZeroExit && Number(nonZeroExit[1]) !== 0) {
    throw new Error(item.language + ": non-zero exit code. " + result.diagnostics.slice(0, 500));
  }
  console.log("[PASS] TIO " + item.language + ": " + normalize(result.stdout) +
    (nonZeroExit ? " (exit " + nonZeroExit[1] + ")" : ""));
}

console.log("TIO no-key smoke test passed for Java, Python 3 and C (GCC).");


// Live integration: invoke the deployed Supabase judge through its existing
// public app key. This exercises the real Judge0 -> TIO failover path.
const appSource = readFileSync("app.js", "utf8");
const configMatch = appSource.match(/const SUPABASE_URL="([^"]+)";const SUPABASE_KEY="([^"]+)"/);
if (!configMatch) throw new Error("Could not read the existing AP X CODE Supabase public configuration.");
const [, supabaseUrl, supabaseKey] = configMatch;
const problemBank = JSON.parse(readFileSync("data/problems.json", "utf8"));
const solutionBank = JSON.parse(readFileSync("data/solutions.json", "utf8"));
const problem = problemBank.problems.find((item) => item.id === 1);
const solution = solutionBank.solutions.find((item) => item.id === 1);
if (!problem || !solution) throw new Error("Question 1 integration fixtures are missing.");

async function runJudge(language, code, customInput) {
  const payload = { action: "run", questionId: 1, language, code };
  if (customInput !== undefined) payload.customInput = customInput;
  const response = await fetch(supabaseUrl + "/functions/v1/judge", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + supabaseKey,
      "apikey": supabaseKey
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(60000)
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); }
  catch { throw new Error(language + ": judge returned non-JSON HTTP " + response.status + ": " + raw.slice(0, 300)); }
  if (!response.ok) throw new Error(language + ": judge HTTP " + response.status + ": " + String(data.error || raw).slice(0, 600));
  if (customInput !== undefined) {
    if (data.mode !== "custom-run" || !data.result || typeof data.result !== "object") {
      throw new Error(language + ": incomplete custom-run payload " + JSON.stringify(data).slice(0, 800));
    }
    return data;
  }
  if (data.mode !== "run" || data.total !== 3 || !Array.isArray(data.results) || data.results.length !== 3) {
    throw new Error(language + ": incomplete judge payload " + JSON.stringify(data).slice(0, 800));
  }
  return data;
}

for (const language of ["java", "python", "c"]) {
  const data = await runJudge(language, solution.solutions[language]);
  const failed = data.results.filter((item, index) =>
    item.passed !== true || normalize(item.actual) !== normalize(problem.samples[index].output));
  if (data.passed !== 3 || failed.length) {
    throw new Error(language + ": expected 3/3 visible cases, got " + data.passed + "/3. " +
      JSON.stringify(failed).slice(0, 1000));
  }
  console.log("[PASS] AP X CODE live judge " + language + ": " + data.passed + "/3 visible cases");
}

// A deliberately incorrect but valid Java program must produce Wrong Answer,
// not a runner error or a false Accepted verdict.
const wrongAnswer = await runJudge(
  "java",
  'public class Main { public static void main(String[] args) { System.out.println("wrong"); } }'
);
if (wrongAnswer.passed !== 0 || wrongAnswer.results.some((item) => item.passed === true)) {
  throw new Error("The live judge did not reject a deliberately incorrect Java solution.");
}
console.log("[PASS] AP X CODE live judge wrong-answer classification: 0/3");

console.log("AP X CODE live judge integration passed for Java, Python, C and Wrong Answer classification.");

const compileFailure = await runJudge(
  "java",
  "public class Main { public static void main(String[] args) { System.out.println( ; } }"
);
if (compileFailure.passed !== 0 ||
    compileFailure.results.some((item) => item.status !== "Compilation Error")) {
  throw new Error("The live judge did not classify invalid Java source as Compilation Error.");
}
console.log("[PASS] AP X CODE live judge compilation-error classification");

const runtimeFailure = await runJudge(
  "java",
  'public class Main { public static void main(String[] args) { throw new RuntimeException("smoke"); } }'
);
if (runtimeFailure.passed !== 0 ||
    runtimeFailure.results.some((item) => item.status !== "Runtime Error")) {
  throw new Error("The live judge did not classify a Java exception as Runtime Error.");
}
console.log("[PASS] AP X CODE live judge runtime-error classification");

const customRun = await runJudge(
  "java",
  'import java.util.Scanner; public class Main { public static void main(String[] args) { System.out.println(new Scanner(System.in).nextLine().toUpperCase()); } }',
  "ap_x_custom"
);
if (customRun.result.status !== "Executed" || normalize(customRun.result.actual) !== "AP_X_CUSTOM") {
  throw new Error("The live custom-stdin run did not return the expected output: " + JSON.stringify(customRun.result));
}
console.log("[PASS] AP X CODE custom stdin: AP_X_CUSTOM");

console.log("Extended live judge integration passed: success, wrong answer, compilation error, runtime error and custom stdin.");

