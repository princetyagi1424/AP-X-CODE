const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");
const bank = JSON.parse(fs.readFileSync(path.join(root, "data", "problems.json"), "utf8"));
const study = JSON.parse(fs.readFileSync(path.join(root, "data", "solutions.json"), "utf8"));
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
  for (const problem of bank.problems) {
    const material = study.solutions.find(item => item.id === problem.id);
    const dir = path.join(tempRoot, "q" + problem.id);
    fs.mkdirSync(dir, { recursive: true });

    const javaFile = path.join(dir, "Main.java");
    fs.writeFileSync(javaFile, material.solutions.java);
    run("javac", ["-encoding", "UTF-8", "-d", dir, javaFile], "", "Q" + problem.id + " Java compilation");
    compiled.java++;
    for (const sample of problem.samples) {
      const actual = run("java", ["-cp", dir, "Main"], sample.input, "Q" + problem.id + " Java sample " + sample.case);
      verifyOutput(actual, sample.output, "Q" + problem.id + " Java sample " + sample.case);
      sampleRuns++;
    }

    const pyFile = path.join(dir, "main.py");
    fs.writeFileSync(pyFile, material.solutions.python);
    for (const sample of problem.samples) {
      const actual = run("python3", [pyFile], sample.input, "Q" + problem.id + " Python sample " + sample.case);
      verifyOutput(actual, sample.output, "Q" + problem.id + " Python sample " + sample.case);
      sampleRuns++;
    }
    compiled.python++;

    const cFile = path.join(dir, "main.c");
    const binary = path.join(dir, "solution-c");
    fs.writeFileSync(cFile, material.solutions.c);
    run("gcc", ["-std=c11", "-O2", "-Wall", "-Wextra", cFile, "-o", binary], "", "Q" + problem.id + " C compilation");
    compiled.c++;
    for (const sample of problem.samples) {
      const actual = run(binary, [], sample.input, "Q" + problem.id + " C sample " + sample.case);
      verifyOutput(actual, sample.output, "Q" + problem.id + " C sample " + sample.case);
      sampleRuns++;
    }
  }
  console.log("Solution verification passed: " + compiled.java + " Java, " + compiled.python + " Python and " + compiled.c + " C reference programs; " + sampleRuns + " visible sample executions.");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
