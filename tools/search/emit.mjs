// Writes public/data/search.json: the index behind the site-wide search (/tim).
// Runs after the vocab, grammar and phrases emitters (it reads their output).
// Phrases are not repeated here: the search page also loads public/data/phrases.json.
import { readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));
const levels = ["a1", "a2", "b1", "b2", "c1", "c2"];

// Words with a Vietnamese meaning: [id, headword, level, meaning]
const words = [];
for (const lv of levels) {
  const { words: base, vi } = await read(`public/data/vocab/${lv}.json`);
  const meaning = new Map(vi.flatMap((f) => f.entries).map((e) => [e.id, e.meanings.map((m) => m.vi).join("; ")]));
  for (const w of base) if (meaning.has(w.id)) words.push([w.id, w.headword, w.level, meaning.get(w.id)]);
}

// Grammar lessons: [id, title, level, summary]
const lessons = [];
for (const lv of levels) {
  for (const l of await read(`public/data/grammar/${lv}.json`)) lessons.push([l.id, l.title, l.level ?? lv.toUpperCase(), l.summary ?? ""]);
}

// Cẩm nang guides: [id, title, category, summary]
const dir = new URL("src/content/guides/", root);
const guides = [];
for (const f of (await readdir(dir)).filter((f) => f.endsWith(".json")).sort()) {
  const g = JSON.parse(await readFile(new URL(f, dir), "utf8"));
  guides.push([g.id, g.title, g.category, g.summary]);
}

await writeFile(new URL("public/data/search.json", root), JSON.stringify({ words, lessons, guides }));
console.log(`search: ${words.length} words, ${lessons.length} lessons, ${guides.length} guides`);
