// Prints the next Cẩm nang topics to write: backlog entries whose guide file does not exist yet.
// Usage: npm run guides:next -- [count=15] [category]
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const { topics } = JSON.parse(readFileSync(join(root, "docs", "guide-backlog.json"), "utf8"));
const count = Number(process.argv[2] ?? 15) || 15;
const category = process.argv[3];
const open = topics.filter((t) => !existsSync(join(root, "src", "content", "guides", `${t.id}.json`)));
const pick = open.filter((t) => !category || t.category === category).slice(0, count);
console.log(`Backlog: ${topics.length - open.length}/${topics.length} done, ${open.length} left.\n`);
for (const t of pick) console.log(`${t.id}  [${t.category}, ${t.levels.join("/")}]\n  ${t.title}\n  Góc nhìn: ${t.angle}\n`);
