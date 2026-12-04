// Prints what Tra câu already has, so a new batch does not repeat it:
// the number of phrases per topic, the next batch file, and every Vietnamese
// wording (main and "also") with its id. Usage: npm run phrases:list [topic]
import { readdir, readFile } from "node:fs/promises";

const dir = new URL("../../src/content/phrases/vi/", import.meta.url);
const files = (await readdir(dir)).filter((f) => /^batch-\d+\.json$/.test(f)).sort();
const only = process.argv[2];

const counts = {};
const lines = [];
for (const f of files) {
  for (const p of JSON.parse(await readFile(new URL(f, dir), "utf8")).phrases) {
    counts[p.topic] = (counts[p.topic] ?? 0) + 1;
    if (!only || p.topic === only) lines.push(`${p.topic}\t${p.id}\t${p.vi}${p.also?.length ? `  (cũng: ${p.also.join("; ")})` : ""}\t${p.en}`);
  }
}

const next = String(files.length + 1).padStart(2, "0");
console.log(`Next file: src/content/phrases/vi/batch-${next}.json (batch ${files.length + 1})`);
console.log("Phrases per topic:", JSON.stringify(counts));
console.log(lines.join("\n"));
