const endpoint = "https://codecompiler.forgesparse.com/api/run";
const timeoutMs = 25000;
const smokeInput = "AP_X_CODE_SMOKE";

const checks = [
  {
    language: "python",
    version: "latest",
    file: "main.py",
    code: "import sys\nprint(sys.stdin.readline().strip())"
  },
  {
    language: "java",
    version: "latest",
    file: "Main.java",
    code: "import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner scanner = new Scanner(System.in);\n    System.out.println(scanner.nextLine());\n  }\n}"
  },
  {
    language: "c",
    version: "latest",
    file: "main.c",
    code: "#include <stdio.h>\nint main(void) { char value[128]; if (scanf(\"%127s\", value) == 1) puts(value); return 0; }"
  }
];

const normalize = (value) => String(value ?? "").trim().split(/\\s+/).filter(Boolean).join(" ");

for (const item of checks) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Accept": "application/json" },
    body: JSON.stringify({
      language: item.language,
      version: item.version,
      files: [{ name: item.file, content: item.code }],
      stdin: smokeInput
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });

  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); }
  catch { throw new Error(item.language + ": provider returned non-JSON HTTP " + response.status + ": " + raw.slice(0, 300)); }

  if (!response.ok) {
    throw new Error(item.language + ": HTTP " + response.status + " " + raw.slice(0, 500));
  }
  if (data.error) {
    throw new Error(item.language + ": provider error " + String(data.error) + " " + raw.slice(0, 500));
  }

  const output = data.stdout ?? data.output ?? "";
  if (Number(data.code) !== 0 || normalize(output) !== smokeInput) {
    throw new Error(item.language + ": unexpected result " + JSON.stringify({
      code: data.code, stdout: data.stdout, stderr: data.stderr, output: data.output
    }));
  }

  console.log("[PASS] " + item.language + " no-key execution: " + normalize(output));
}

console.log("No-key CodeCompiler smoke test passed for Java, Python and C.");
