const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const bank = JSON.parse(fs.readFileSync(path.join(root, "data", "problems.json"), "utf8"));
const study = JSON.parse(fs.readFileSync(path.join(root, "data", "solutions.json"), "utf8"));
const problems = bank.problems;

if (!Array.isArray(problems) || problems.length !== 34) throw new Error("Expected exactly 34 problem specifications.");
if (!Array.isArray(study.solutions) || study.solutions.length !== 34) throw new Error("Expected hints and solutions for all 34 questions.");
const ids = new Set();
for (const [index, problem] of problems.entries()) {
  const id = index + 1;
  if (problem.id !== id || ids.has(problem.id)) throw new Error("Problem IDs must be unique and sequential.");
  ids.add(problem.id);
  if (!problem.title || !problem.topic || !app.includes(JSON.stringify(problem.title))) throw new Error("Problem title is missing from the UI catalogue: " + id);
  if (!Array.isArray(problem.samples) || problem.samples.length !== 3) throw new Error("Each question must have exactly 3 visible examples: " + id);
  if (problem.testCaseCount !== 10 || problem.visibleTestCount !== 3) throw new Error("Each question must declare 3 visible + 7 hidden tests: " + id);
  if (problem.samples.some(sample => typeof sample.input !== "string" || typeof sample.output !== "string")) throw new Error("Invalid sample input/output for question " + id);
  const material = study.solutions[index];
  if (material.id !== id || !material.hint || !material.approach || !material.complexity) throw new Error("Hint or explanation missing for question " + id);
  for (const language of ["java", "python", "c"]) {
    const code = material.solutions?.[language];
    if (typeof code !== "string" || !code.trim() || !code.includes("main")) throw new Error("Complete " + language + " solution missing for question " + id);
  }
}
if (problems[7].samples[1].output !== "4") throw new Error("Q8 sample 2 must count four distinct length-3 windows.");
if (problems[16].samples[0].output !== "30") throw new Error("Q17 Baseball Game sample 1 must total 30.");
if (!app.includes('action:"profile"') || !app.includes("avatarDataUrl")) throw new Error("Profile editor integration is missing.");
if (!app.includes("solutionBankReady") || !app.includes('setStudyPanel("hint")') || !app.includes('setStudyPanel("solution")')) throw new Error("Hint/solution UI wiring is missing.");
if (/service_role|SUPABASE_SERVICE_ROLE_KEY/i.test(app)) throw new Error("A server-only Supabase secret appears in frontend JavaScript.");
console.log("AP X CODE checks passed: 34 questions, per-question hints, 102 complete language programs, visible-sample audit, and no service-role key in frontend.");
