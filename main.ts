// Writes the entry text: one short Node program (main.mjs) that reads a
// CSV file from /input/<id>.in and writes the deduplicated CSV to
// /output/<id>.out.  The program is assembled line by line below and
// checked against the 1000-character gate before it is written.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const program = [
  'import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";',
  'import { join } from "node:path";',
  "// Header once; exact duplicate data rows removed, first occurrence kept.",
  'const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";',
  'const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";',
  "mkdirSync(outDir, { recursive: true });",
  "for (const name of readdirSync(inDir).sort()) {",
  '  if (!name.endsWith(".in")) continue;',
  '  const lines = readFileSync(join(inDir, name), "utf8").split("\\n");',
  '  if (lines.at(-1) === "") lines.pop(); // ignore one trailing empty line',
  "  const seen = new Set(); // whole data rows already kept",
  "  const kept = lines.length ? [lines[0]] : []; // header, once, unchanged",
  "  for (let i = 1; i < lines.length; i++) {",
  "    const row = lines[i];",
  "    if (!seen.has(row)) { seen.add(row); kept.push(row); }",
  "  }",
  '  const text = kept.length ? kept.join("\\n") + "\\n" : "";',
  '  writeFileSync(join(outDir, name.slice(0, -3) + ".out"), text);',
  "}",
];

function check(text: string): string {
  if (text.length < 1 || text.length > 1000) {
    throw new Error(`entry must be 1..1000 characters, got ${text.length}`);
  }
  if (!text.trim()) throw new Error("entry must not be only whitespace");
  for (const needle of ["main", "/input", "/output", "new Set()", "lines[0]"]) {
    if (needle !== "main" && !text.includes(needle)) {
      throw new Error(`entry is missing ${needle}`);
    }
  }
  return text;
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), check(program.join("\n")) + "\n");
