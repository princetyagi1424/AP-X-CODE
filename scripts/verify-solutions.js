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
let baseCasePrograms = 0;
const baseCaseBank = JSON.parse(fs.readFileSync(path.join(root, "data", "base-case-templates.json"), "utf8"));
const baseCaseAnswers = {
 9:{java:"if (n < 10) return n;",python:"if n < 10:\n    return n",c:"if (n < 10) return n;"},
 10:{java:"if (n <= 1) return 1L;",python:"if n <= 1:\n    return 1",c:"if (n <= 1) return 1ULL;"},
 11:{java:"if (n == 1) return true;",python:"if n == 1:\n    return True",c:"if (n == 1) return 1;"},
 12:{java:"if (i >= a.length - 1) return true;",python:"if i >= len(a) - 1:\n    return True",c:"if (i >= n - 1) return 1;"},
 13:{java:"if (left >= right) return;",python:"if left >= right:\n    return",c:"if (left >= right) return;"},
 29:{java:"if (head == null) return null;",python:"if head is None:\n    return None",c:"if (head == NULL) return NULL;"},
 30:{java:"if (head == null) return 0;",python:"if head is None:\n    return 0",c:"if (head == NULL) return 0;"},
 31:{java:"if (index == values.length) return null;",python:"if index == len(values):\n    return None",c:"if (index == n) return NULL;"},
 32:{java:"if (fast == null || fast.next == null) return false;",python:"if fast is None or fast.next is None:\n    return False",c:"if (fast == NULL || fast->next == NULL) return 0;"},
 33:{java:"if (head == null || head.next == null) return head;",python:"if head is None or head.next is None:\n    return head",c:"if (head == NULL || head->next == NULL) return head;"}
};
function fillBaseCase(template, language, answer) {
  const lines = template.split("\n");
  const start = lines.findIndex(line => line.includes("<BASE_CASE_START>"));
  const end = lines.findIndex((line, index) => index > start && line.includes("<BASE_CASE_END>"));
  if (start < 0 || end <= start) throw new Error("Missing Base Case markers.");
  const indent = (lines[start].match(/^\s*/) || [""])[0];
  const answerLines = answer.split("\n").map(line => indent + line);
  lines.splice(start + 1, end - start - 1, ...answerLines);
  return lines.join("\n");
}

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
  for (const [idText, answers] of Object.entries(baseCaseAnswers)) {
    const id = Number(idText);
    const problem = bank.problems.find(item => item.id === id);
    const folder = path.join(tempRoot, "base-case-q" + id);
    fs.mkdirSync(folder, { recursive: true });
    for (const language of ["java", "python", "c"]) {
      const source = fillBaseCase(baseCaseBank.questions[idText][language], language, answers[language]);
      if (language === "java") {
        const file = path.join(folder, "Main.java");
        fs.writeFileSync(file, source);
        run("javac", ["-encoding", "UTF-8", "-d", folder, file], "", "Base Case Q" + id + " Java compilation");
        for (const sample of problem.samples) verifyOutput(run("java", ["-cp", folder, "Main"], sample.input, "Base Case Q" + id + " Java sample " + sample.case), sample.output, "Base Case Q" + id + " Java sample " + sample.case);
      } else if (language === "python") {
        const file = path.join(folder, "main.py");
        fs.writeFileSync(file, source);
        for (const sample of problem.samples) verifyOutput(run("python3", [file], sample.input, "Base Case Q" + id + " Python sample " + sample.case), sample.output, "Base Case Q" + id + " Python sample " + sample.case);
      } else {
        const file = path.join(folder, "main.c"), binary = path.join(folder, "base-case-c");
        fs.writeFileSync(file, source);
        run("gcc", ["-std=c11", "-O2", "-Wall", "-Wextra", file, "-o", binary], "", "Base Case Q" + id + " C compilation");
        for (const sample of problem.samples) verifyOutput(run(binary, [], sample.input, "Base Case Q" + id + " C sample " + sample.case), sample.output, "Base Case Q" + id + " C sample " + sample.case);
      }
      baseCasePrograms++;
      sampleRuns += 3;
    }
  }
  console.log("Solution verification passed: " + compiled.java + " Java, " + compiled.python + " Python and " + compiled.c + " C reference programs; " + baseCasePrograms + " Base Case starter programs; " + sampleRuns + " visible sample executions.");
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
