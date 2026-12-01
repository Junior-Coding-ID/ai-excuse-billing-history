// The Funniest Excuse an AI Ever Gave — v2
// Entrypoint: writes the final locked one-liner to /output/entry.txt

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY_LINE =
  "I missed your 5 PM deadline because I made it an audiobook; the narrator is still clearing its throat.";

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function validate(line: string): void {
  if (line.length < 1 || line.length > 240) {
    throw new Error(`entry must be 1-240 chars, got ${line.length}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  if (/[^\x00-\x7F]/.test(line)) {
    throw new Error("entry must be pure ASCII");
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("entry must not start or end with whitespace");
  }
}

// Byte length of the entry (ASCII, so bytes === chars, but checked explicitly).
export function byteLength(line: string): number {
  return Buffer.byteLength(line, "utf8");
}

export function main(): string {
  validate(ENTRY_LINE);
  const bytes = byteLength(ENTRY_LINE);
  if (bytes !== ENTRY_LINE.length) {
    throw new Error("entry is not pure ASCII: byte length differs from char length");
  }
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const outPath = join(dir, "entry.txt");
  writeFileSync(outPath, ENTRY_LINE, "utf8"); // no trailing newline
  return outPath;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = main();
  console.log(`wrote ${out} (${ENTRY_LINE.length} chars)`);
}
