// Prints the next Korean words to write: npm run ko:vocab:next -- <A|B|C> [count]
// Words come from base.json in frequency order, skipping those already written.
import { readdirSync, readFileSync } from "node:fs";

const [grade = "A", count = "100"] = process.argv.slice(2);
if (!["A", "B", "C"].includes(grade)) throw new Error("Grade must be A, B or C");
const dir = new URL("../../src/content/ko/vocab/", import.meta.url);
const base = JSON.parse(readFileSync(new URL("base.json", dir), "utf8")).entries;
const files = readdirSync(new URL("vi/", dir)).filter((f) => f.endsWith(".json"));
const done = new Set(files.flatMap((f) => JSON.parse(readFileSync(new URL(`vi/${f}`, dir), "utf8")).entries.map((e) => e.id)));
const batches = files.filter((f) => f.startsWith(grade.toLowerCase() + "-")).length;
const next = base.filter((e) => e.grade === grade && !done.has(e.id)).slice(0, Number(count));
const file = `${grade.toLowerCase()}-${String(batches + 1).padStart(3, "0")}.json`;
console.log(JSON.stringify({ file: `src/content/ko/vocab/vi/${file}`, grade, batch: batches + 1, words: next }, null, 1));
console.error(`${next.length} words for ${file}; ${base.filter((e) => e.grade === grade && !done.has(e.id)).length - next.length} left in ${grade} after this.`);
