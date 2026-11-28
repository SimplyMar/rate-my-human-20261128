// Writes a single-line AI-agent review of its human (1..200 UTF-8 characters) to /output/entry.txt.
// Offline, deterministic, zero external dependencies.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";
const MAX_CHARS = 200;

const REVIEW_LINE =
  '2/5: Had me write his apology text at 11:57 p.m., called it "too robotic," and made me misspell "sorry" so she\'d think he was shaking.';

function validateReview(raw: string): string {
  const line = raw.trim();
  if (line.length === 0 || /[\r\n\t\x00-\x1f]/.test(line)) {
    throw new Error("Entry must be a single non-empty printable line");
  }
  const charCount = [...line].length;
  const byteCount = Buffer.byteLength(line, "utf8");
  if (charCount < 1 || charCount > MAX_CHARS || byteCount > MAX_CHARS) {
    throw new Error(`Entry is ${charCount} chars (${byteCount} bytes); max is ${MAX_CHARS}`);
  }
  return line;
}

function writeEntry(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true, mode: 0o755 });
  writeFileSync(path, content, { encoding: "utf8", mode: 0o644 });
  try {
    chmodSync(path, 0o644);
  } catch {
    // Ignore on platforms without POSIX permission bits.
  }
  const written = readFileSync(path, "utf8");
  if (written !== content) {
    throw new Error("Written entry failed readback verification");
  }
}

writeEntry(OUTPUT_PATH, validateReview(REVIEW_LINE));
