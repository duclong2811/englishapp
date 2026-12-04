// Writes public/data/phrases.json: the small search index the Tra câu page
// downloads (vi, en, other wordings, topic, level). The full entries stay in
// src/content/phrases and are rendered on each phrase page.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);
const dir = new URL("src/content/phrases/vi/", root);
const files = (await readdir(dir)).filter((f) => /^batch-\d+\.json$/.test(f)).sort();

const index = [];
for (const f of files) {
  const { phrases } = JSON.parse(await readFile(new URL(f, dir), "utf8"));
  for (const p of phrases) {
    index.push({ id: p.id, vi: p.vi, en: p.en, topic: p.topic, level: p.level, alts: (p.alts ?? []).map((a) => a.en), also: p.also ?? [] });
  }
}

await mkdir(new URL("public/data/", root), { recursive: true });
await writeFile(new URL("public/data/phrases.json", root), JSON.stringify(index));
console.log(`phrases: ${index.length} entries from ${files.length} batches`);
