const endpoint = "https://tio.run/cgi-bin/run/api/no-cache/";
const smokeInput = "AP_X_CODE_SMOKE";
const timeoutMs = 45000;

const checks = [
  {
    language: "python3",
    code: "import sys\nprint(sys.stdin.readline().strip())"
  },
  {
    language: "java-jdk",
    code: "import java.util.Scanner;\npublic class Main {\n  public static void main(String[] args) {\n    Scanner scanner = new Scanner(System.in);\n    System.out.println(scanner.nextLine());\n  }\n}"
  },
  {
    language: "c-gcc",
    code: "#include <stdio.h>\nint main(void) { char value[128]; if (scanf(\"%127s\", value) == 1) puts(value); return 0; }"
  }
];

const encoder = new TextEncoder();
const normalize = (value) => String(value ?? "").trim().split(/\\s+/).filter(Boolean).join(" ");

async function deflateRaw(inputBytes) {
  const stream = new Blob([inputBytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function execute(language, code, input) {
  const codeBytes = encoder.encode(code);
  const inputBytes = encoder.encode(input);
  const requestText =
    "Vlang\\x001\\x00" + language + "\\x00" +
    "F.code.tio\\x00" + codeBytes.byteLength + "\\x00" + code +
    "F.input.tio\\x00" + inputBytes.byteLength + "\\x00" + input +
    "Vargs\\x000\\x00R";
  const payload = await deflateRaw(encoder.encode(requestText));

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8", "Accept": "*/*" },
    body: payload,
    signal: AbortSignal.timeout(timeoutMs)
  });

  const bytes = new Uint8Array(await response.arrayBuffer());
  if (!response.ok) {
    const message = new TextDecoder().decode(bytes).slice(0, 500);
    throw new Error(language + ": TIO HTTP " + response.status + " " + message);
  }
  if (bytes.length <= 16) {
    throw new Error(language + ": TIO returned an empty or truncated response (" + bytes.length + " bytes).");
  }

  const separator = new TextDecoder().decode(bytes.slice(0, 16));
  const responseText = new TextDecoder().decode(bytes);
  const fields = responseText.slice(16).split(separator);
  return { stdout: fields[0] ?? "", diagnostics: fields.slice(1).join("\\n"), rawBytes: bytes.length };
}

for (const item of checks) {
  const result = await execute(item.language, item.code, smokeInput);
  if (normalize(result.stdout) !== smokeInput) {
    throw new Error(item.language + ": output mismatch. " + JSON.stringify(result));
  }
  const nonZeroExit = result.diagnostics.match(/Exit code:\\s*(-?\\d+)/i);
  if (nonZeroExit && Number(nonZeroExit[1]) !== 0) {
    throw new Error(item.language + ": non-zero exit code. " + result.diagnostics.slice(0, 500));
  }
  console.log("[PASS] TIO " + item.language + ": " + normalize(result.stdout) +
    (nonZeroExit ? " (exit " + nonZeroExit[1] + ")" : ""));
}

console.log("TIO no-key smoke test passed for Java, Python 3 and C (GCC).");
