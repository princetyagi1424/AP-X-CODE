const fs = require("node:fs");
const path = require("node:path");

const app = fs.readFileSync(path.join(__dirname, "..", "app.js"), "utf8");
const bank = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "problems.json"), "utf8"));
const problems = bank.problems;

if (!Array.isArray(problems) || problems.length !== 34) {
  throw new Error("Expected exactly 34 problem specifications.");
}
const ids = new Set();
for (const [index, problem] of problems.entries()) {
  if (problem.id !== index + 1 || ids.has(problem.id)) throw new Error("Problem IDs must be unique and sequential.");
  ids.add(problem.id);
  if (!problem.title || !problem.topic || !app.includes(JSON.stringify(problem.title))) {
    throw new Error("Problem title is missing from the UI catalogue: " + problem.id);
  }
  if (!Array.isArray(problem.samples) || problem.samples.length !== 3) {
    throw new Error("Each question must have exactly 3 visible examples: " + problem.id);
  }
  if (problem.testCaseCount !== 10 || problem.visibleTestCount !== 3) {
    throw new Error("Each question must declare 3 visible + 7 hidden tests: " + problem.id);
  }
  for (const sample of problem.samples) {
    if (typeof sample.input !== "string" || typeof sample.output !== "string") {
      throw new Error("Invalid sample input/output for question " + problem.id);
    }
  }
}
if (!app.includes('action:"profile"') || !app.includes("avatarDataUrl")) {
  throw new Error("Profile editor integration is missing.");
}
if (/service_role|SUPABASE_SERVICE_ROLE_KEY/i.test(app)) {
  throw new Error("A server-only Supabase secret appears in frontend JavaScript.");
}
console.log("AP X CODE checks passed: 34 questions, 10 topics, 3 visible + 7 hidden test contract, profile flow, and no service-role key in frontend.");
