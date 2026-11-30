// Lists the words of a grade that are not in a topic yet: npm run ko:topics:left -- <A|B|C>
// One line per word: id, word, part of speech, first Vietnamese meaning. Order is frequency.
import { existsSync, readdirSync, readFileSync } from "node:fs";

const [grade = "A"] = process.argv.slice(2);
if (!["A", "B", "C"].includes(grade)) throw new Error("Grade must be A, B or C");
const dir = new URL("../../src/content/ko/vocab/", import.meta.url);
const base = JSON.parse(readFileSync(new URL("base.json", dir), "utf8")).entries;
const meaning = new Map();
for (const f of readdirSync(new URL("vi/", dir)).filter((f) => f.endsWith(".json")))
  for (const e of JSON.parse(readFileSync(new URL(`vi/${f}`, dir), "utf8")).entries) meaning.set(e.id, e.meanings.map((m) => m.vi).join(" / "));
const topicsFile = new URL(`topics-${grade.toLowerCase()}.json`, dir);
const placed = new Set(existsSync(topicsFile) ? JSON.parse(readFileSync(topicsFile, "utf8")).topics.flatMap((t) => t.words) : []);
const left = base.filter((e) => e.grade === grade && !placed.has(e.id));
for (const e of left) console.log([e.id, e.word, e.pos.join(","), meaning.get(e.id) ?? ""].join("\t"));
console.error(`${left.length} of ${base.filter((e) => e.grade === grade).length} grade ${grade} words are not in a topic yet.`);
