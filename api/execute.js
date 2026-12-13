const LANGUAGES = { java: 62, python: 71, c: 50 };
const windows = new Map();
function allowRequest(req) {
  const forwarded = req.headers["x-forwarded-for"] || "unknown";
  const ip = String(forwarded).split(",")[0].trim();
  const now = Date.now();
  const entry = windows.get(ip) || { start: now, count: 0 };
  if (now - entry.start > 60_000) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  windows.set(ip, entry);
  if (windows.size > 5000) for (const [key, value] of windows) if (now - value.start > 120_000) windows.delete(key);
  return entry.count <= 12;
}
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (!allowRequest(req)) return res.status(429).json({ error: "Rate limit reached. Try again in one minute." });
  const origin = req.headers.origin;
  if (origin && !/^https:\/\/(ap-x-code(?:-[a-z0-9-]+)?\.vercel\.app|localhost(?::\d+)?)$/i.test(origin)) return res.status(403).json({ error: "Origin not allowed" });
  const { language, filename, code, stdin = "" } = req.body || {};
  const expectedFiles = { java: "Main.java", python: "main.py", c: "main.c" };
  if (!LANGUAGES[language] || filename !== expectedFiles[language]) return res.status(400).json({ error: "Unsupported language or filename" });
  if (typeof code !== "string" || !code.trim() || code.length > 20000) return res.status(400).json({ error: "Code must be 1–20,000 characters" });
  if (typeof stdin !== "string" || stdin.length > 4000) return res.status(400).json({ error: "Input is too large" });
  try {
    const upstream = await fetch("https://ce.judge0.com/submissions?base64_encoded=false&wait=true", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        language_id: LANGUAGES[language], source_code: code, stdin,
        cpu_time_limit: 3, cpu_extra_time: 1, wall_time_limit: 5,
        memory_limit: 128000, stack_limit: 64000, max_file_size: 1024
      }),
      signal: AbortSignal.timeout(9000)
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status === 429 ? 429 : 502).json({ error: data.message || "Code execution provider is temporarily unavailable." });
    return res.status(200).json({
      run: {
        stdout: data.stdout || "",
        stderr: data.stderr || "",
        compile_output: data.compile_output || "",
        code: data.exit_code,
        status: data.status?.description || "Unknown",
        time: data.time || null,
        memory: data.memory || null
      }
    });
  } catch (error) {
    return res.status(502).json({ error: error.name === "TimeoutError" ? "Execution timed out. Try again." : "Execution provider connection failed." });
  }
};