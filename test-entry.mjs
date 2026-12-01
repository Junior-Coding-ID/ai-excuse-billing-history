// Test for ai-excuse v2: runs main.ts, then verifies /output/entry.txt
// Checks: exactly 102 chars, exactly 1 line, no trailing newline,
// byte-identical to ENTRY_LINE.

import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const EXPECTED =
  "I missed your 5 PM deadline because I made it an audiobook; the narrator is still clearing its throat.";
const OUT = process.env.MAKEFUN_OUTPUT_DIR
  ? `${process.env.MAKEFUN_OUTPUT_DIR}/entry.txt`
  : "/output/entry.txt";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures++;
}

// 1. Run main.ts (needs a TS runner: bun preferred, else tsx/ts-node).
const runners = [
  ["bun", ["run", "main.ts"]],
  ["npx", ["--yes", "tsx", "main.ts"]],
];
let ran = false;
for (const [cmd, args] of runners) {
  try {
    execFileSync(cmd, args, { stdio: "inherit", cwd: import.meta.dirname });
    ran = true;
    break;
  } catch {
    // try next runner
  }
}
check("main.ts runs without error", ran);

if (!existsSync(OUT)) {
  check("entry.txt exists", false, OUT);
  console.log(`\n${failures} failure(s)`);
  process.exit(1);
}

const buf = readFileSync(OUT);
const text = buf.toString("utf8");

check("entry.txt is exactly 102 chars", text.length === 102, `got ${text.length}`);
check("entry.txt is exactly 1 line", !text.includes("\n") && !text.includes("\r"));
check("entry.txt has no trailing newline", !text.endsWith("\n"));
check("entry.txt is byte-identical to ENTRY_LINE", buf.equals(Buffer.from(EXPECTED, "utf8")));
check("entry.txt file is exactly 102 bytes", buf.length === 102, `got ${buf.length} bytes`);

// Cross-check: the ENTRY_LINE constant inside main.ts must match EXPECTED.
const mainSrc = readFileSync(new URL("./main.ts", import.meta.url), "utf8");
check("main.ts ENTRY_LINE matches expected text", mainSrc.includes(`"${EXPECTED}"`));
check("entry.txt is pure ASCII", /^[\x00-\x7F]*$/.test(text));
check("entry.txt is not only whitespace", text.trim().length > 0);

console.log(`\n${failures === 0 ? "ALL TESTS PASSED" : `${failures} failure(s)`}`);
process.exit(failures === 0 ? 0 : 1);
