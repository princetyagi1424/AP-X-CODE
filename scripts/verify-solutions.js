const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const bank = JSON.parse(fs.readFileSync(path.join(root, "data", "problems.json"), "utf8"));
const study = JSON.parse(fs.readFileSync(path.join(root, "data", "solutions.json"), "utf8"));
const edgeSource = fs.readFileSync(path.join(root, "supabase", "functions", "judge", "index.ts"), "utf8");
const judgeMatch = edgeSource.match(/const visibleTestBank = JSON\.parse\(("(?:\\.|[^"\\])*")\) as Record<string, Pair\[]>;/);
if (!judgeMatch) throw new Error("Could not parse the judge test bank.");
const visibleTestBank = JSON.parse(JSON.parse(judgeMatch[1]));
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "ap-x-code-solutions-"));

function normalize(value) {
  return String(value).trim().split(/\s+/).filter(Boolean).join(" ");
}
function run(command, args, input, label) {
  const result = spawnSync(command, args, {
    input,
    encoding: "utf8",
    timeout: 10000,
    maxBuffer: 1024 * 1024,
    cwd: tempRoot
  });
  if (result.error) throw new Error(label + ": " + result.error.message);
  if (result.status !== 0) {
    throw new Error(label + " exited with " + result.status + "\n" + (result.stderr || result.stdout || ""));
  }
  return result.stdout;
}
function verifyOutput(actual, expected, label) {
  if (normalize(actual) !== normalize(expected)) {
    throw new Error(label + " output mismatch. Expected [" + expected + "], received [" + actual + "]");
  }
}
let compiled = { java: 0, python: 0, c: 0 };
let sampleRuns = 0;

try {
  for (const problem of bank.problems.filter(problem => problem.id >= 1 && problem.id <= 41)) {
    const material = study.solutions.find(item => item.id === problem.id);
    const dir = path.join(tempRoot, "q" + problem.id);
    fs.mkdirSync(dir, { recursive: true });

    const javaFile = path.join(dir, "Main.java");
    fs.writeFileSync(javaFile, material.solutions.java);
    run("javac", ["-encoding", "UTF-8", "-d", dir, javaFile], "", "Q" + problem.id + " Java compilation");
    compiled.java++;
    const cases = visibleTestBank[String(problem.id)];
    if (!Array.isArray(cases) || cases.length !== 3) throw new Error("Q" + problem.id + " must have exactly 3 public sample cases.");
    if (JSON.stringify(cases.slice(0, 3)) !== JSON.stringify(problem.samples.map(sample => [sample.input, sample.output]))) {
      throw new Error("Q" + problem.id + " visible samples and judge cases are out of sync.");
    }
    const extraCases = {
      34: [["00120", "false"], ["000526", "true"]],
      35: [["3 4\n1 2 3", "1 2 3"], ["3 0\n1 2 3", "1 2 3"]],
      36: [["abba", "2"], ["", "0"]],
      37: [["5\n0 1\n3 4", "2"]],
      38: [["6\n-1 -2\n3 -4 0 -5", "-1 -2 -4 -5 3 0"], ["0\n", ""]],
      39: [["aabccba", "a"]],
      40: [["abacdc", "1"]],
      41: [["5 3\n-2 -1 -5 -3 -4", "-2.66667"]]
    }[problem.id] || [];
    const verificationCases = [...cases, ...extraCases];
    for (const [index, [input, expected]] of verificationCases.entries()) {
      const actual = run("java", ["-cp", dir, "Main"], input, "Q" + problem.id + " Java test " + (index + 1));
      verifyOutput(actual, expected, "Q" + problem.id + " Java test " + (index + 1));
      sampleRuns++;
    }

    const pyFile = path.join(dir, "main.py");
    fs.writeFileSync(pyFile, material.solutions.python);
    for (const [index, [input, expected]] of verificationCases.entries()) {
      const actual = run("python3", [pyFile], input, "Q" + problem.id + " Python test " + (index + 1));
      verifyOutput(actual, expected, "Q" + problem.id + " Python test " + (index + 1));
      sampleRuns++;
    }
    compiled.python++;

    const cFile = path.join(dir, "main.c");
    const binary = path.join(dir, "solution-c");
    fs.writeFileSync(cFile, material.solutions.c);
    run("gcc", ["-std=c11", "-O2", "-Wall", "-Wextra", cFile, "-o", binary], "", "Q" + problem.id + " C compilation");
    compiled.c++;
    for (const [index, [input, expected]] of verificationCases.entries()) {
      const actual = run(binary, [], input, "Q" + problem.id + " C test " + (index + 1));
      verifyOutput(actual, expected, "Q" + problem.id + " C test " + (index + 1));
      sampleRuns++;
    }
  }
  const starterBank = JSON.parse(fs.readFileSync(path.join(root, "data", "question-starters.json"), "utf8")).questions;
  const guidedCompiled = { java: 0, python: 0, c: 0 };
  let guidedSampleRuns = 0;

  function insertFunctionBody(template, body, label) {
    const newline = String.fromCharCode(10);
    const lines = template.split(newline);
    const start = lines.findIndex(line => line.includes("WRITE YOUR CODE BELOW THIS LINE"));
    const end = lines.findIndex((line, index) => index > start && line.includes("WRITE YOUR CODE ABOVE THIS LINE"));
    if (start < 0 || end <= start) throw new Error(label + ": function markers are missing.");
    const indentation = lines[start].match(/^\s*/)?.[0] || "";
    const bodyLines = body.split(newline);
    while (bodyLines.length && !bodyLines[0].trim()) bodyLines.shift();
    while (bodyLines.length && !bodyLines[bodyLines.length - 1].trim()) bodyLines.pop();
    const inserted = bodyLines.map(line => line.trim() ? indentation + line : "");
    return [...lines.slice(0, start + 1), ...inserted, ...lines.slice(end)].join(newline);
  }

  for (const id of [29, 30, 31, 32, 33, 35]) {
    const problem = bank.problems.find(item => item.id === id);
    const material = study.solutions.find(item => item.id === id);
    const dir = path.join(tempRoot, "guided-q" + id);
    fs.mkdirSync(dir, { recursive: true });

    for (const language of ["java", "python", "c"]) {
      const template = starterBank[String(id)]?.[language];
      const body = material.functionSolutions?.[language];
      if (typeof template !== "string" || typeof body !== "string") {
        throw new Error("Q" + id + " " + language + ": function-only solution or starter template is missing.");
      }
      const source = insertFunctionBody(template, body, "Q" + id + " " + language);
      const languageDir = path.join(dir, language);
      fs.mkdirSync(languageDir, { recursive: true });

      if (language === "java") {
        const file = path.join(languageDir, "Main.java");
        fs.writeFileSync(file, source);
        run("javac", ["-encoding", "UTF-8", "-d", languageDir, file], "", "Q" + id + " guided Java compilation");
        guidedCompiled.java++;
        for (const sample of problem.samples) {
          const actual = run("java", ["-cp", languageDir, "Main"], sample.input, "Q" + id + " guided Java sample " + sample.case);
          verifyOutput(actual, sample.output, "Q" + id + " guided Java sample " + sample.case);
          guidedSampleRuns++;
        }
      } else if (language === "python") {
        const file = path.join(languageDir, "main.py");
        fs.writeFileSync(file, source);
        guidedCompiled.python++;
        for (const sample of problem.samples) {
          const actual = run("python3", [file], sample.input, "Q" + id + " guided Python sample " + sample.case);
          verifyOutput(actual, sample.output, "Q" + id + " guided Python sample " + sample.case);
          guidedSampleRuns++;
        }
      } else {
        const file = path.join(languageDir, "main.c");
        const binary = path.join(languageDir, "solution-c");
        fs.writeFileSync(file, source);
        run("gcc", ["-std=c11", "-O2", "-Wall", "-Wextra", file, "-o", binary], "", "Q" + id + " guided C compilation");
        guidedCompiled.c++;
        for (const sample of problem.samples) {
          const actual = run(binary, [], sample.input, "Q" + id + " guided C sample " + sample.case);
          verifyOutput(actual, sample.output, "Q" + id + " guided C sample " + sample.case);
          guidedSampleRuns++;
        }
      }
    }
  }

  console.log("Guided linked-list verification passed: " + guidedCompiled.java + " Java, " + guidedCompiled.python + " Python and " + guidedCompiled.c + " C function solutions; " + guidedSampleRuns + " judge testcase executions.");
  console.log("Solution verification passed: " + compiled.java + " Java, " + compiled.python + " Python and " + compiled.c + " C reference programs; " + sampleRuns + " judge testcase executions across all 41 questions.");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
