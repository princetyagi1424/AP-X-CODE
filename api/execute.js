const ALLOWED = { java: { file: "Main.java" }, python: { file: "main.py" }, c: { file: "main.c" } };
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const origin = req.headers.origin;
  if (origin && !/^https:\/\/[a-z0-9.-]+$/.test(origin)) return res.status(403).json({ error: "Invalid origin" });
  const { language, filename, code, stdin = "" } = req.body || {};
  if (!ALLOWED[language] || filename !== ALLOWED[language].file) return res.status(400).json({ error: "Unsupported language or filename" });
  if (typeof code !== "string" || !code.trim() || code.length > 30000) return res.status(400).json({ error: "Code must be 1–30,000 characters" });
  if (typeof stdin !== "string" || stdin.length > 5000) return res.status(400).json({ error: "Input is too large" });
  const base = process.env.PISTON_URL;
  if (!base) return res.status(503).json({ error: "Code runner is not configured. Add PISTON_URL in Vercel. Use a private, self-hosted Piston instance; the public Piston API is restricted." });
  try {
    const runtimesRes = await fetch(base.replace(/\/$/, "") + "/api/v2/runtimes", { headers: process.env.PISTON_API_KEY ? { Authorization: process.env.PISTON_API_KEY } : {} });
    if (!runtimesRes.ok) throw new Error("Runner runtimes endpoint returned " + runtimesRes.status);
    const runtimes = await runtimesRes.json();
    const aliases = { java: ["java"], python: ["python"], c: ["c"] };
    const runtime = runtimes.find(r => aliases[language].some(a => r.language === a || (r.aliases || []).includes(a)));
    if (!runtime) return res.status(503).json({ error: "This language is not installed on the configured runner." });
    const response = await fetch(base.replace(/\/$/, "") + "/api/v2/execute", {
      method: "POST", headers: { "Content-Type": "application/json", ...(process.env.PISTON_API_KEY ? { Authorization: process.env.PISTON_API_KEY } : {}) },
      body: JSON.stringify({ language: runtime.language, version: runtime.version, files: [{ name: filename, content: code }], stdin, compile_timeout: 10000, run_timeout: 3000, compile_memory_limit: 128000000, run_memory_limit: 128000000 })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: data.message || "Runner rejected the execution request" });
    return res.status(200).json(data);
  } catch (error) { return res.status(502).json({ error: "Runner connection failed: " + error.message }); }
};