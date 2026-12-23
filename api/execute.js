const { Readable, Writable } = require("node:stream");

const FIREBASE_ISSUER = "https://securetoken.google.com/ap-x-code";
const FIREBASE_AUDIENCE = "ap-x-code";
const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_BODY_BYTES = 180 * 1024;
const MAX_SOURCE_LENGTH = 20000;
const MAX_INPUT_LENGTH = 10000;
const MAX_EXPECTED_LENGTH = 10000;
const MAX_OUTPUT_BYTES = 32 * 1024;
const COMMAND_TIMEOUT_MS = 4000;
const rateWindows = new Map();

let firebaseModulesPromise;
function firebaseModules() {
  if (!firebaseModulesPromise) {
    firebaseModulesPromise = Promise.all([
      import("jose")
    ]).then(([jose]) => ({
      keys: jose.createRemoteJWKSet(new URL(FIREBASE_JWKS_URL)),
      jwtVerify: jose.jwtVerify
    }));
  }
  return firebaseModulesPromise;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.end(JSON.stringify(body));
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  return origin === "https://ap-x-code.vercel.app" ||
    /^https:\/\/ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin) ||
    /^http:\/\/localhost(?::\d+)?$/i.test(origin);
}

async function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    const size = Buffer.byteLength(JSON.stringify(req.body));
    if (size > MAX_BODY_BYTES) throw new RangeError("Request body is too large.");
    return req.body;
  }
  if (typeof req.body === "string" || Buffer.isBuffer(req.body)) {
    const raw = Buffer.from(req.body);
    if (raw.length > MAX_BODY_BYTES) throw new RangeError("Request body is too large.");
    return JSON.parse(raw.toString("utf8"));
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) throw new RangeError("Request body is too large.");
    chunks.push(buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function normalizeOutput(value) {
  return String(value ?? "").trim().split(/\\s+/).filter(Boolean).join(" ");
}

function outputsMatch(actual, expected) {
  const left = normalizeOutput(actual);
  const right = normalizeOutput(expected);
  if (left === right) return true;
  const actualTokens = left ? left.split(" ") : [];
  const expectedTokens = right ? right.split(" ") : [];
  if (actualTokens.length !== expectedTokens.length) return false;
  return actualTokens.every((token, index) => {
    if (token === expectedTokens[index]) return true;
    if (!/^[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?$/i.test(token) ||
        !/^[+-]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[+-]?\\d+)?$/i.test(expectedTokens[index])) return false;
    const actualNumber = Number(token);
    const expectedNumber = Number(expectedTokens[index]);
    return Number.isFinite(actualNumber) && Number.isFinite(expectedNumber) &&
      Math.abs(actualNumber - expectedNumber) <= 1e-5;
  });
}

function checkRateLimit(ip, action) {
  const now = Date.now();
  if (rateWindows.size > 10000) {
    for (const [key, slot] of rateWindows) {
      if (now - slot.started > 120000) rateWindows.delete(key);
    }
  }
  const key = action + ":" + ip;
  const slot = rateWindows.get(key) || { started: now, count: 0 };
  if (now - slot.started >= 60000) {
    slot.started = now;
    slot.count = 0;
  }
  slot.count++;
  rateWindows.set(key, slot);
  const limit = action === "submit" ? 4 : 10;
  return slot.count <= limit;
}

class BoundedWritable extends Writable {
  constructor(limit) {
    super();
    this.limit = limit;
    this.parts = [];
    this.bytes = 0;
    this.truncated = false;
  }

  _write(chunk, encoding, callback) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding);
    const remaining = Math.max(0, this.limit - this.bytes);
    if (remaining > 0) {
      const part = buffer.subarray(0, remaining);
      this.parts.push(part);
      this.bytes += part.length;
    }
    if (buffer.length > remaining) this.truncated = true;
    callback();
  }

  value() {
    return Buffer.concat(this.parts, this.bytes).toString("utf8");
  }
}

async function verifyFirebaseToken(req) {
  const authorization = String(req.headers.authorization || "");
  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token || token.length > 8192) throw new Error("A verified Google sign-in is required.");
  const { keys, jwtVerify } = await firebaseModules();
  const verified = await jwtVerify(token, keys, {
    issuer: FIREBASE_ISSUER,
    audience: FIREBASE_AUDIENCE
  });
  const claims = verified.payload;
  const email = String(claims.email || "").trim().toLowerCase();
  if (!claims.sub || !email || claims.email_verified !== true ||
      claims.firebase?.sign_in_provider !== "google.com") {
    throw new Error("A verified Google sign-in is required.");
  }
  return { uid: String(claims.sub), email };
}

async function runCommand(user, cmd, args, input, timeoutMs) {
  const stdout = new BoundedWritable(MAX_OUTPUT_BYTES);
  const stderr = new BoundedWritable(MAX_OUTPUT_BYTES);
  const result = await user.runCommand({
    cmd,
    args,
    cwd: user.homeDir,
    stdin: Readable.from([input]),
    stdout,
    stderr,
    timeoutMs
  });
  return {
    exitCode: result.exitCode,
    durationMs: Number.isFinite(result.durationMs) ? result.durationMs : null,
    stdout: stdout.value(),
    stderr: stderr.value(),
    stdoutTruncated: stdout.truncated,
    stderrTruncated: stderr.truncated
  };
}

function formatResult(status, actual, runtimeMs, compileOutput, stderr, truncated) {
  return {
    passed: false,
    status,
    actual,
    runtimeMs,
    memoryMb: null,
    compileOutput: String(compileOutput || "").slice(0, 20000),
    stderr: String(stderr || "").slice(0, 12000),
    truncated: Boolean(truncated),
    unavailable: false,
    error: null
  };
}

async function runCasesWithConcurrency(cases, concurrency, runCase) {
  const results = new Array(cases.length);
  let nextIndex = 0;
  const workers = Array.from({ length: Math.min(concurrency, cases.length) }, async () => {
    while (true) {
      const index = nextIndex++;
      if (index >= cases.length) return;
      results[index] = await runCase(cases[index], index);
    }
  });
  const settled = await Promise.allSettled(workers);
  const failed = settled.find(item => item.status === "rejected");
  if (failed) throw failed.reason;
  return results;
}

async function handleExecution(body) {
  const { Sandbox } = await import("@vercel/sandbox");
  const snapshotId = String(process.env.APX_RUNNER_SNAPSHOT_ID || "");
  if (!/^snap_[A-Za-z0-9]+$/.test(snapshotId)) {
    throw new Error("AP X CODE Native Runner is not configured with a compiler snapshot.");
  }

  const sandbox = await Sandbox.create({
    source: { type: "snapshot", snapshotId },
    region: "bom1",
    resources: { vcpus: 1 },
    timeout: 65000,
    persistent: false,
    networkPolicy: "deny-all",
    tags: { app: "ap-x-code", purpose: "judge" }
  });

  try {
    const runner = await sandbox.createUser("apxrunner");
    const language = body.language;
    const source = body.code;

    const files = language === "java"
      ? [{ path: "Main.java", content: Buffer.from(source, "utf8") }]
      : language === "python"
        ? [{ path: "Main.py", content: Buffer.from(source, "utf8") }]
        : [{ path: "main.c", content: Buffer.from(source, "utf8") }];

    await runner.writeFiles(files);

    let compilation = null;
    if (language === "java") {
      compilation = await runCommand(
        runner,
        "javac",
        ["--release", "21", "-encoding", "UTF-8", "-proc:none", "-J-Xmx512m", "Main.java"],
        "",
        25000
      );
    } else if (language === "c") {
      compilation = await runCommand(
        runner,
        "gcc",
        ["-std=c11", "-O2", "-pipe", "-Wall", "-Wextra", "-fstack-protector-strong", "main.c", "-lm", "-o", "main"],
        "",
        20000
      );
    } else {
      compilation = await runCommand(
        runner,
        "python3",
        ["-I", "-m", "py_compile", "Main.py"],
        "",
        12000
      );
    }

    if (compilation.exitCode !== 0) {
      const diagnostic = [compilation.stdout, compilation.stderr].filter(Boolean).join("\n");
      return body.cases.map(test => ({
        ...formatResult("Compilation Error", "", compilation.durationMs, diagnostic, "", false),
        expected: test.expected
      }));
    }

    return await runCasesWithConcurrency(body.cases, 3, async (test, index) => {
      const caseDirectory = "/tmp/apx-case-" + index;
      let script;
      if (language === "java") {
        script = "mkdir -p " + caseDirectory + " && cp Main*.class " + caseDirectory + "/ && cd " + caseDirectory +
          " && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 2.5s /usr/bin/java -Xms16m -Xmx192m -XX:MaxMetaspaceSize=96m -XX:ReservedCodeCacheSize=48m -XX:ActiveProcessorCount=1 -XX:+UseSerialGC -cp . Main";
      } else if (language === "c") {
        script = "mkdir -p " + caseDirectory + " && cp " + runner.homeDir + "/main " + caseDirectory + "/main && cd " + caseDirectory +
          " && ulimit -v 524288 && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 2.5s ./main";
      } else {
        script = "mkdir -p " + caseDirectory + " && cp " + runner.homeDir + "/Main.py " + caseDirectory + "/Main.py && cd " + caseDirectory +
          " && ulimit -v 524288 && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 2.5s /usr/bin/python3 -I Main.py";
      }
      const command = await runCommand(runner, "/bin/bash", ["-lc", script], test.input, COMMAND_TIMEOUT_MS);
      const actual = command.stdout;
      let status;
      let passed = false;
      if (command.exitCode === 124 || command.exitCode === 137) {
        status = "Time Limit Exceeded";
      } else if (command.stdoutTruncated || command.stderrTruncated) {
        status = "Output Limit Exceeded";
      } else if (command.exitCode === 0) {
        passed = body.action === "custom" ? true : outputsMatch(actual, test.expected);
        status = body.action === "custom" ? "Executed" : passed ? "Accepted" : "Wrong Answer";
      } else {
        status = "Runtime Error";
      }
      return {
        ...formatResult(status, actual, command.durationMs, "", command.stderr, command.stdoutTruncated || command.stderrTruncated),
        passed,
        expected: test.expected
      };
    });
  } finally {
    await sandbox.stop().catch(() => undefined);
  }
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin || "";
  if (!isAllowedOrigin(origin)) return send(res, 403, { error: "Origin not allowed." });
  res.setHeader("Vary", "Origin");
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "authorization, content-type");
  }
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "POST") return send(res, 405, { error: "Method not allowed." });

  let body;
  try {
    body = await readBody(req);
  } catch (error) {
    const status = error instanceof RangeError ? 413 : 400;
    return send(res, status, { error: error.message || "Invalid request body." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return send(res, 400, { error: "Invalid JSON request." });
  }

  const action = String(body.action || "");
  const language = String(body.language || "");
  const code = body.code;
  const cases = body.cases;
  const expectedCount = action === "run" ? 3 : action === "custom" ? 1 : action === "submit" ? 10 : 0;
  if (!expectedCount || !["java", "python", "c"].includes(language) ||
      typeof code !== "string" || !code.trim() || code.length > MAX_SOURCE_LENGTH ||
      !Array.isArray(cases) || cases.length !== expectedCount ||
      cases.some(test => !test || typeof test.input !== "string" ||
        typeof test.expected !== "string" ||
        test.input.length > MAX_INPUT_LENGTH || test.expected.length > MAX_EXPECTED_LENGTH)) {
    return send(res, 400, { error: "Invalid language, source code or testcase batch." });
  }

  if (action === "submit") {
    try {
      await verifyFirebaseToken(req);
    } catch (error) {
      return send(res, 401, { error: error.message || "Verified Google sign-in required." });
    }
  }

  const ip = String(req.headers["x-apx-client-ip"] || req.headers["x-forwarded-for"] || "unknown")
    .split(",")[0].trim().slice(0, 80);
  if (!checkRateLimit(ip, action)) {
    return send(res, 429, { error: "Runner rate limit reached. Wait one minute and retry." });
  }

  try {
    const results = await handleExecution({ action, language, code, cases });
    return send(res, 200, { engine: "APX Native Judge", results });
  } catch (error) {
    const message = String(error && error.message || error || "Unknown runner failure");
    console.error("[apx-native-judge] execution failed", {
      action,
      language,
      message: message.slice(0, 500)
    });
    return send(res, 503, {
      error: "AP X CODE Native Runner could not start or complete this execution. No verdict was recorded. Please retry."
    });
  }
};
