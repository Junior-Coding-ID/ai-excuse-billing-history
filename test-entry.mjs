// Local contract test for the AI-Excuse entry.
// Runs main.ts (via node, which strips types on Node 22.18+) and checks
// /output/entry.txt against the kit contract (RULES.txt): UTF-8 text,
// 1–240 characters, not only whitespace, exactly one line, byte-identical
// to the FINAL LOCK v3 (119 chars, pure ASCII, no trailing newline).
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const MAIN = join(HERE, "main.ts");
const OUTPUT = "/output/entry.txt";
const FINAL_LOCK =
  "I missed your 5 PM deadline because your billing history shows you cancel $20-a-month agents the day after they finish.";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

execFileSync(process.execPath, [MAIN], { stdio: "inherit" });

const data = readFileSync(OUTPUT);
const text = data.toString("utf8");
check("file is valid UTF-8 (round-trips)", Buffer.from(text, "utf8").equals(data));
check("char count is 119", [...text].length === 119, `got ${[...text].length}`);
check("byte length is 119", data.length === 119, `got ${data.length}`);
check("single line (no CR/LF)", !text.includes("\n") && !text.includes("\r"));
check("not only whitespace", text.trim().length > 0);
check(
  "pure ASCII",
  [...text].every((ch) => ch.codePointAt(0) <= 127),
);
check("byte-identical to FINAL LOCK", text === FINAL_LOCK);
check(
  "sha256 matches expected",
  createHash("sha256").update(data).digest("hex") ===
    createHash("sha256").update(FINAL_LOCK, "utf8").digest("hex"),
);
check("no trailing newline", !data.toString("utf8").endsWith("\n"));

if (failures > 0) {
  console.error(`${failures} check(s) FAILED`);
  process.exit(1);
}
console.log("ALL CHECKS PASSED");
