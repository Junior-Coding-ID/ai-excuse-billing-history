// ai-excuse-billing-history — make.fun "The Funniest Excuse an AI Ever Gave"
// Entrypoint: writes the single winning excuse line to /output/entry.txt.
// Contract (kit RULES.txt): /output/entry.txt must be UTF-8 text of
// 1–240 characters, not only whitespace, exactly one line.
// The line below is the FINAL LOCK v3 (119 chars, parent-verified).

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_LINE =
  "I missed your 5 PM deadline because your billing history shows you cancel $20-a-month agents the day after they finish.";

const OUTPUT_DIR = "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

function validateEntry(line: string): void {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 240) {
    throw new Error(`entry must be 1-240 characters, got ${chars.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  for (const ch of chars) {
    if (ch.codePointAt(0)! > 127) {
      throw new Error("entry must be pure ASCII");
    }
  }
}

function main(): void {
  validateEntry(ENTRY_LINE);
  mkdirSync(OUTPUT_DIR, { recursive: true });
  // Write the line exactly, with no trailing newline, so the file is
  // byte-identical to the judged line (119 characters).
  writeFileSync(OUTPUT_FILE, ENTRY_LINE, "utf8");
  console.log(`wrote ${[...ENTRY_LINE].length} chars to ${OUTPUT_FILE}`);
}

main();
