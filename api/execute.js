const { Readable, Writable } = require("node:stream");

const FIREBASE_ISSUER = "https://securetoken.google.com/ap-x-code";
const FIREBASE_AUDIENCE = "ap-x-code";
const FIREBASE_JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const MAX_BODY_BYTES = 180 * 1024;
const MAX_SOURCE_LENGTH = 20000;
const MAX_INPUT_LENGTH = 10000;
const MAX_EXPECTED_LENGTH = 10000;
const MAX_OUTPUT_BYTES = 32 * 1024;
const COMMAND_TIMEOUT_MS = 8000;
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
  return String(value ?? "").trim().split(/\s+/).filter(Boolean).join(" ");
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
    const numericToken = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i;
    if (!numericToken.test(token) || !numericToken.test(expectedTokens[index])) return false;
    const actualNumber = Number(token);
    const expectedNumber = Number(expectedTokens[index]);
    return Number.isFinite(actualNumber) && Number.isFinite(expectedNumber) &&
      Math.abs(actualNumber - expectedNumber) <= 1e-5;
  });
}

function logExecutionStage(action, language, stage, startedAt, extra = {}) {
  console.info("[apx-performance]", {
    action,
    language,
    stage,
    durationMs: Math.max(0, Date.now() - startedAt),
    ...extra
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

const SQL_RUNNER_SCRIPT = "import json, sys, sqlite3, time, re\n\npayload = json.load(sys.stdin)\nquery = str(payload.get(\"query\") or \"\").strip()\nreference = str(payload.get(\"referenceSolution\") or \"\").strip()\ncases = payload.get(\"cases\") or []\njudge_mode = str(payload.get(\"judgeMode\") or \"select\")\npost_query = str(payload.get(\"postQuery\") or \"SELECT 1;\").strip()\nDENY = sqlite3.SQLITE_DENY\nOK = sqlite3.SQLITE_OK\n\nDDL_AND_DANGEROUS = {\n    getattr(sqlite3, name) for name in (\n        \"SQLITE_INSERT\", \"SQLITE_UPDATE\",\n        \"SQLITE_CREATE_INDEX\", \"SQLITE_CREATE_TABLE\", \"SQLITE_CREATE_TEMP_INDEX\",\n        \"SQLITE_CREATE_TEMP_TABLE\", \"SQLITE_CREATE_TEMP_TRIGGER\", \"SQLITE_CREATE_TEMP_VIEW\",\n        \"SQLITE_CREATE_TRIGGER\", \"SQLITE_CREATE_VIEW\", \"SQLITE_DROP_INDEX\",\n        \"SQLITE_DROP_TABLE\", \"SQLITE_DROP_TEMP_INDEX\", \"SQLITE_DROP_TEMP_TABLE\",\n        \"SQLITE_DROP_TEMP_TRIGGER\", \"SQLITE_DROP_TEMP_VIEW\", \"SQLITE_DROP_TRIGGER\",\n        \"SQLITE_DROP_VIEW\", \"SQLITE_ALTER_TABLE\", \"SQLITE_ATTACH\", \"SQLITE_DETACH\",\n        \"SQLITE_PRAGMA\", \"SQLITE_TRANSACTION\", \"SQLITE_SAVEPOINT\", \"SQLITE_REINDEX\",\n        \"SQLITE_ANALYZE\"\n    ) if hasattr(sqlite3, name)\n}\n\ndef make_authorizer(allow_delete):\n    def authorizer(action, arg1, arg2, database, trigger):\n        if action in DDL_AND_DANGEROUS:\n            return DENY\n        if action == getattr(sqlite3, \"SQLITE_DELETE\", -1) and not allow_delete:\n            return DENY\n        if action == getattr(sqlite3, \"SQLITE_FUNCTION\", -1):\n            fn = str(arg2 or arg1 or \"\").lower()\n            if fn in (\"load_extension\", \"writefile\", \"readfile\"):\n                return DENY\n        return OK\n    return authorizer\n\ndef cell_text(value):\n    if value is None:\n        return \"null\"\n    if isinstance(value, float):\n        if value != value or value in (float(\"inf\"), float(\"-inf\")):\n            return str(value)\n        return format(value, \".12g\")\n    if isinstance(value, bytes):\n        return value.hex()\n    return str(value)\n\ndef strip_leading_comments(sql):\n    prefix = str(sql or \"\").strip()\n    while True:\n        if prefix.startswith(\"--\"):\n            newline = prefix.find(\"\\n\")\n            if newline < 0:\n                return \"\"\n            prefix = prefix[newline + 1:].lstrip()\n            continue\n        if prefix.startswith(\"/*\"):\n            comment_end = prefix.find(\"*/\", 2)\n            if comment_end < 0:\n                return \"\"\n            prefix = prefix[comment_end + 2:].lstrip()\n            continue\n        return prefix\n\ndef run_query(setup, sql, mutation=False, inspect_query=\"\"):\n    sql = str(sql or \"\").strip()\n    prefix = strip_leading_comments(sql)\n    if mutation:\n        if not re.match(r\"^DELETE\\s+FROM\\b\", prefix, re.I):\n            raise ValueError(\"This problem accepts only a DELETE FROM statement.\")\n    elif not re.match(r\"^(SELECT|WITH)\\b\", prefix, re.I):\n        raise ValueError(\"Only read-only SELECT queries and CTEs are allowed.\")\n\n    connection = sqlite3.connect(\":memory:\", isolation_level=None)\n    connection.create_function(\"REGEXP\", 2, lambda pattern, value: 1 if value is not None and re.search(str(pattern), str(value)) else 0)\n    try:\n        connection.executescript(str(setup or \"\"))\n        connection.set_authorizer(make_authorizer(mutation))\n        started = time.perf_counter()\n        steps = [0]\n        def progress():\n            steps[0] += 1000\n            return 1 if (time.perf_counter() - started) > 0.25 or steps[0] > 300000 else 0\n        connection.set_progress_handler(progress, 1000)\n        cursor = connection.execute(sql)\n        if mutation:\n            cursor = connection.execute(inspect_query)\n        if cursor.description is None:\n            raise ValueError(\"Your query must return a result set.\")\n        if len(cursor.description) > 20:\n            raise RuntimeError(\"OUTPUT_LIMIT\")\n        rows = cursor.fetchmany(301)\n        elapsed = (time.perf_counter() - started) * 1000\n        if len(rows) > 300:\n            raise RuntimeError(\"OUTPUT_LIMIT\")\n        normalized = [[cell_text(value) for value in row] for row in rows]\n        return normalized, elapsed\n    finally:\n        connection.close()\n\ndef show(rows):\n    if not rows:\n        return \"Empty\"\n    return \"\\n\".join(\"|\".join(row) for row in rows)\n\ndef cell_equal(left, right):\n    if str(left).lower() == \"null\" and str(right).lower() == \"null\":\n        return True\n    try:\n        from decimal import Decimal\n        return abs(Decimal(str(left)) - Decimal(str(right))) <= Decimal(\"0.00001\")\n    except Exception:\n        return str(left) == str(right)\n\ndef rows_equal(actual, expected, ignore_order=False):\n    if len(actual) != len(expected):\n        return False\n    if not ignore_order:\n        return all(len(a) == len(e) and all(cell_equal(x, y) for x, y in zip(a, e)) for a, e in zip(actual, expected))\n    remaining = list(expected)\n    for row in actual:\n        match_index = next((i for i, candidate in enumerate(remaining)\n                            if len(row) == len(candidate) and all(cell_equal(x, y) for x, y in zip(row, candidate))), None)\n        if match_index is None:\n            return False\n        remaining.pop(match_index)\n    return not remaining\n\ndef main():\n    if not query or len(query) > 20000 or not reference or len(reference) > 20000:\n        raise ValueError(\"SQL source or reference solution is invalid.\")\n    if len(cases) != 1:\n        raise ValueError(\"SQL judge requires exactly one testcase.\")\n    if judge_mode not in (\"select\", \"mutation\"):\n        raise ValueError(\"SQL judge mode is invalid.\")\n    if judge_mode == \"mutation\" and not re.match(r\"^SELECT\\b\", strip_leading_comments(post_query), re.I):\n        raise ValueError(\"Mutation comparison query is invalid.\")\n\n    results = []\n    test = cases[0]\n    setup = str(test.get(\"input\") or \"\")\n    try:\n        if judge_mode == \"mutation\":\n            expected_rows, _ = run_query(setup, reference, True, post_query)\n            actual_rows, elapsed = run_query(setup, query, True, post_query)\n        else:\n            expected_rows, _ = run_query(setup, reference)\n            actual_rows, elapsed = run_query(setup, query)\n        actual_output = show(actual_rows)\n        expected_output = show(expected_rows)\n        if len(actual_output) > 800 or len(expected_output) > 800:\n            raise RuntimeError(\"OUTPUT_LIMIT\")\n        passed = rows_equal(actual_rows, expected_rows, ignore_order=not bool(re.search(r\"\\bORDER\\s+BY\\b\", reference, re.I)))\n        results.append({\n            \"case\": 1, \"passed\": passed,\n            \"status\": \"Accepted\" if passed else \"Wrong Answer\",\n            \"actual\": actual_output, \"expected\": expected_output,\n            \"runtimeMs\": round(elapsed, 3), \"memoryMb\": None,\n            \"stderr\": \"\", \"compileOutput\": \"\", \"unavailable\": False, \"error\": None\n        })\n    except Exception as error:\n        message = str(error)\n        status = \"Output Limit Exceeded\" if message == \"OUTPUT_LIMIT\" else (\n            \"Time Limit Exceeded\" if \"interrupted\" in message.lower() else \"SQL Error\"\n        )\n        if \"interrupted\" in message.lower():\n            message = \"Query exceeded the SQL execution budget.\"\n        if status == \"SQL Error\":\n            message = message[:1200]\n        results.append({\n            \"case\": 1, \"passed\": False, \"status\": status,\n            \"actual\": \"\", \"expected\": \"\", \"runtimeMs\": None, \"memoryMb\": None,\n            \"stderr\": message, \"compileOutput\": \"\", \"unavailable\": False, \"error\": None\n        })\n    print(json.dumps({\"results\": results}, separators=(\",\", \":\")))\n\ntry:\n    main()\nexcept Exception as error:\n    print(json.dumps({\"error\": str(error)[:1000], \"results\": []}, separators=(\",\", \":\")))\n    sys.exit(2)\n";

async function handleSqlExecution(runner, body) {
  const writeStartedAt = Date.now();
  await runner.writeFiles([{ path: "sql_judge.py", content: Buffer.from(SQL_RUNNER_SCRIPT, "utf8") }]);
  logExecutionStage(body.action, "sql", "write_runner", writeStartedAt);
  const input = JSON.stringify({ query: body.code, referenceSolution: body.referenceSolution, cases: body.cases, judgeMode: body.judgeMode, postQuery: body.postQuery });
  // Keep the command timeout comfortably below the Sandbox command timeout. The old
  // 12s/13s pairing could kill Python before its JSON diagnostic was flushed.
  const commandStartedAt = Date.now();
  const command = await runCommand(
    runner,
    "/bin/bash",
    ["-lc", "ulimit -v 524288 && ulimit -f 2048 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=TERM --kill-after=2s 18s /usr/bin/python3 -I -u sql_judge.py"],
    input,
    23000
  );
  logExecutionStage(body.action, "sql", "sqlite_execution", commandStartedAt, {
    commandDurationMs: command.durationMs
  });
  const stdout = String(command.stdout || "").trim();
  let payload = null;
  if (stdout) {
    try { payload = JSON.parse(stdout); }
    catch {
      if (command.exitCode === 0) throw new Error("SQL runner returned an invalid result payload.");
    }
  }
  // Python's top-level exception handler writes a structured JSON error before
  // exiting non-zero. Read that first instead of replacing it with a generic error.
  if (payload?.error) throw new Error(String(payload.error).slice(0, 1200));
  if (command.exitCode !== 0) {
    const diagnostic = [command.stderr, stdout].filter(Boolean).join("\n").slice(0, 1200);
    const code = command.exitCode === 124 || command.exitCode === 137 || command.exitCode === 143
      ? "timed out or was terminated"
      : "exited with code " + String(command.exitCode);
    throw new Error(diagnostic || ("SQL runner process " + code + " after " + String(command.durationMs ?? "unknown") + "ms."));
  }
  if (command.stdoutTruncated || command.stderrTruncated) {
    throw new Error("SQL runner output exceeded its safe size limit.");
  }
  if (!payload || !Array.isArray(payload.results) || payload.results.length !== body.cases.length) {
    throw new Error("SQL runner returned an incomplete result batch.");
  }
  return payload.results.map((result, index) => ({
    ...formatResult(result.status, result.actual, result.runtimeMs, "", result.stderr, false),
    passed: result.passed === true,
    expected: result.expected,
    memoryMb: null,
    case: index + 1
  }));
}

async function handleExecution(body) {
  const { Sandbox } = await import("@vercel/sandbox");
  const snapshotId = String(process.env.APX_RUNNER_SNAPSHOT_ID || "");
  if (!/^snap_[A-Za-z0-9]+$/.test(snapshotId)) {
    throw new Error("AP X CODE Native Runner is not configured with a compiler snapshot.");
  }

  const fallbackSnapshotId = String(process.env.APX_RUNNER_FALLBACK_SNAPSHOT_ID || "");
  const createOptions = {
    region: "bom1",
    resources: { vcpus: 1 },
    timeout: 65000,
    persistent: false,
    networkPolicy: "deny-all",
    tags: { app: "ap-x-code", purpose: "judge" }
  };

  const sandboxCreateStartedAt = Date.now();
  let sandbox;
  let hasPrecreatedRunner = true;
  try {
    sandbox = await Sandbox.create({
      ...createOptions,
      source: { type: "snapshot", snapshotId }
    });
  } catch (primaryError) {
    // Keep the previous compiler snapshot as a safe rollback path. It has no
    // pre-created user, so the slower createUser() path is used only on fallback.
    if (!/^snap_[A-Za-z0-9]+$/.test(fallbackSnapshotId) || fallbackSnapshotId === snapshotId) {
      throw primaryError;
    }
    console.warn("[apx-native-judge] optimized snapshot unavailable; using fallback", {
      message: String(primaryError?.message || primaryError).slice(0, 250)
    });
    hasPrecreatedRunner = false;
    sandbox = await Sandbox.create({
      ...createOptions,
      source: { type: "snapshot", snapshotId: fallbackSnapshotId }
    });
  }
  logExecutionStage(body.action, body.language, "sandbox_create", sandboxCreateStartedAt, {
    optimizedSnapshot: hasPrecreatedRunner
  });

  const executionStartedAt = Date.now();
  try {
    const userHandleStartedAt = Date.now();
    // The optimized snapshot already contains this locked-down Linux account.
    // asUser() is local; only the fallback snapshot needs a remote createUser call.
    const runner = hasPrecreatedRunner
      ? sandbox.asUser("apxrunner")
      : await sandbox.createUser("apxrunner");
    logExecutionStage(body.action, body.language, hasPrecreatedRunner ? "sandbox_user_handle" : "sandbox_user_create_fallback", userHandleStartedAt);
    const language = body.language;
    const source = body.code;
    if (language === "sql") return await handleSqlExecution(runner, body);

    const files = language === "java"
      ? [{ path: "Main.java", content: Buffer.from(source, "utf8") }]
      : language === "python"
        ? [{ path: "Main.py", content: Buffer.from(source, "utf8") }]
        : [{ path: "main.c", content: Buffer.from(source, "utf8") }];

    const writeStartedAt = Date.now();
    await runner.writeFiles(files);
    logExecutionStage(body.action, language, "write_source", writeStartedAt);

    let compilation = null;
    const compilationStartedAt = Date.now();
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

    logExecutionStage(body.action, language, "compile", compilationStartedAt, {
      commandDurationMs: compilation.durationMs,
      exitCode: compilation.exitCode
    });
    if (compilation.exitCode !== 0) {
      const diagnostic = [compilation.stdout, compilation.stderr].filter(Boolean).join("\n");
      return body.cases.map(test => ({
        ...formatResult("Compilation Error", "", compilation.durationMs, diagnostic, "", false),
        expected: test.expected
      }));
    }

    const testsStartedAt = Date.now();
    const results = await runCasesWithConcurrency(body.cases, 3, async (test, index) => {
      const caseDirectory = "/tmp/apx-case-" + index;
      let script;
      if (language === "java") {
        script = "mkdir -p " + caseDirectory + " && cp Main*.class " + caseDirectory + "/ && cd " + caseDirectory +
          " && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 5s /usr/bin/java -Xms16m -Xmx192m -XX:MaxMetaspaceSize=96m -XX:ReservedCodeCacheSize=48m -XX:ActiveProcessorCount=1 -XX:+UseSerialGC -cp . Main";
      } else if (language === "c") {
        script = "mkdir -p " + caseDirectory + " && cp " + runner.homeDir + "/main " + caseDirectory + "/main && cd " + caseDirectory +
          " && ulimit -v 524288 && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 5s ./main";
      } else {
        script = "mkdir -p " + caseDirectory + " && cp " + runner.homeDir + "/Main.py " + caseDirectory + "/Main.py && cd " + caseDirectory +
          " && ulimit -v 524288 && ulimit -f 1024 && ulimit -u 64 && ulimit -c 0 && exec /usr/bin/timeout --signal=KILL 5s /usr/bin/python3 -I Main.py";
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
    logExecutionStage(body.action, language, "testcases", testsStartedAt, {
      testcaseCount: results.length,
      passedCount: results.filter(result => result.passed).length
    });
    return results;
  } finally {
    const stopStartedAt = Date.now();
    const stopPromise = sandbox.stop().catch(error => {
      console.warn("[apx-native-judge] sandbox cleanup failed", {
        action: body.action,
        language: body.language,
        message: String(error?.message || error).slice(0, 300)
      });
    });
    // Sandbox cleanup is not part of the verdict. Defer it so the user receives
    // the completed Run/Submit result without waiting several seconds for stop().
    try {
      const { waitUntil } = await import("@vercel/functions");
      waitUntil(stopPromise);
      logExecutionStage(body.action, body.language, "sandbox_stop_deferred", stopStartedAt);
    } catch (error) {
      // Local/non-Vercel fallback: preserve deterministic cleanup.
      await stopPromise;
      logExecutionStage(body.action, body.language, "sandbox_stop", stopStartedAt, {
        deferredCleanupUnavailable: true
      });
    }
    logExecutionStage(body.action, body.language, "request_execution_total", executionStartedAt);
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
  const isSql = language === "sql";
  const expectedCount = isSql
    ? (action === "run" || action === "submit" ? 1 : 0)
    : action === "run" ? 3 : action === "custom" ? 1 : action === "submit" ? 10 : 0;
  if (!expectedCount || (!isSql && !["java", "python", "c"].includes(language)) ||
      typeof code !== "string" || !code.trim() || code.length > MAX_SOURCE_LENGTH ||
      !Array.isArray(cases) || cases.length !== expectedCount ||
      cases.some(test => !test || typeof test.input !== "string" ||
        (!isSql && typeof test.expected !== "string") ||
        (isSql && test.expected !== undefined && typeof test.expected !== "string") ||
        test.input.length > MAX_INPUT_LENGTH || (typeof test.expected === "string" && test.expected.length > MAX_EXPECTED_LENGTH)) ||
      (isSql && (action === "custom" || typeof body.referenceSolution !== "string" ||
        !body.referenceSolution.trim() || body.referenceSolution.length > MAX_SOURCE_LENGTH))) {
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
    const results = await handleExecution({ action, language, code, cases, referenceSolution: body.referenceSolution, judgeMode: body.judgeMode, postQuery: body.postQuery });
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
