"use strict";

const hosts = ["https://api.judge0.com", "https://ce.judge0.com"];
const expected = "APX_JUDGE_SMOKE_OK";
const submissions = [
  {
    language_id: 62,
    source_code: 'public class Main { public static void main(String[] args) { System.out.println("APX_JUDGE_SMOKE_OK"); } }',
    stdin: "",
    expected_output: expected
  },
  {
    language_id: 71,
    source_code: 'print("APX_JUDGE_SMOKE_OK")',
    stdin: "",
    expected_output: expected
  },
  {
    language_id: 50,
    source_code: '#include <stdio.h>\nint main(void) { puts("APX_JUDGE_SMOKE_OK"); return 0; }',
    stdin: "",
    expected_output: expected
  }
].map(item => ({
  ...item,
  cpu_time_limit: 2,
  cpu_extra_time: 1,
  wall_time_limit: 4,
  memory_limit: 128000,
  stack_limit: 64000,
  max_file_size: 1024
}));

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const normalize = value => String(value || "").trim().split(/\s+/).filter(Boolean).join(" ");

async function smokeHost(host) {
  console.log("Checking Judge0 batch host:", host);
  const createResponse = await fetch(host + "/submissions/batch?base64_encoded=false", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({ submissions }),
    signal: AbortSignal.timeout(12000)
  });
  if (!createResponse.ok) {
    const body = (await createResponse.text().catch(() => "")).slice(0, 240);
    throw new Error("Batch create returned HTTP " + createResponse.status + ": " + body);
  }

  const created = await createResponse.json();
  const entries = Array.isArray(created) ? created : created?.submissions;
  if (!Array.isArray(entries) || entries.length !== submissions.length ||
      entries.some(item => typeof item?.token !== "string" || !item.token)) {
    throw new Error("Batch create did not return three submission tokens.");
  }
  const tokens = entries.map(item => item.token);
  const deadline = Date.now() + 25000;
  const byToken = new Map();

  while (Date.now() < deadline) {
    await wait(750);
    const tokenQuery = tokens.map(encodeURIComponent).join(",");
    const fields = "token,stdout,stderr,status_id,compile_output";
    const response = await fetch(
      host + "/submissions/batch?tokens=" + tokenQuery +
        "&base64_encoded=false&fields=" + fields,
      { signal: AbortSignal.timeout(7000) }
    );
    if (!response.ok) {
      const body = (await response.text().catch(() => "")).slice(0, 240);
      throw new Error("Batch status returned HTTP " + response.status + ": " + body);
    }
    const payload = await response.json();
    const rows = Array.isArray(payload?.submissions) ? payload.submissions : [];
    for (const row of rows) if (row?.token) byToken.set(row.token, row);

    const finished = tokens.every(token => {
      const status = Number(byToken.get(token)?.status_id);
      return Number.isFinite(status) && status !== 1 && status !== 2;
    });
    if (finished) {
      const results = tokens.map(token => byToken.get(token));
      const passed = results.every(row =>
        Number(row.status_id) === 3 && normalize(row.stdout) === expected
      );
      if (!passed) {
        throw new Error("The provider completed the batch but one or more Java/Python/C smoke cases failed: " +
          JSON.stringify(results.map(row => ({
            language_id: row.language_id,
            status_id: row.status_id,
            stdout: row.stdout,
            stderr: row.stderr,
            compile_output: row.compile_output
          }))));
      }
      console.log("PASS: Java, Python and C all completed through one Judge0 batch request.");
      return;
    }
  }
  throw new Error("Judge0 accepted the batch but did not finish all three smoke cases within 25 seconds.");
}

(async () => {
  const failures = [];
  for (const host of hosts) {
    try {
      await smokeHost(host);
      process.exit(0);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      failures.push(host + ": " + message);
      console.warn("Judge0 smoke host failed:", host, message);
    }
  }
  console.error("No public Judge0 batch host passed the smoke test.");
  for (const failure of failures) console.error(failure);
  process.exit(1);
})();
