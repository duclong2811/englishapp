#!/usr/bin/env node
// Tools for adding pictures to vocabulary words. See docs/word-image-brief.md.
//
//   npm run images -- candidates A1 [topic-id]   words that could get a picture, with suggested pictures
//   npm run images -- search <keyword>           find pictures in the Fluent Emoji catalog
//   npm run images -- fetch <name> [<name>…]     download pictures into public/word-images/
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const vocabDir = join(root, "src/content/vocab");
const outDir = join(root, "public/word-images");
const catalog = JSON.parse(readFileSync(join(root, "tools/vocab/emoji-catalog.json"), "utf8"));
const images = JSON.parse(readFileSync(join(vocabDir, "word-images.json"), "utf8"));

const [cmd, ...args] = process.argv.slice(2);

function studyWords() {
  const words = new Map(JSON.parse(readFileSync(join(vocabDir, "words.json"), "utf8")).map((w) => [w.id, w]));
  const out = new Map();
  for (const f of readdirSync(join(vocabDir, "vi"))) {
    if (!f.endsWith(".json")) continue;
    for (const e of JSON.parse(readFileSync(join(vocabDir, "vi", f), "utf8")).entries) {
      const w = words.get(e.id);
      if (w) out.set(e.id, { id: e.id, headword: w.headword, level: w.level, meanings: e.meanings });
    }
  }
  return out;
}

function topicsOf() {
  const map = new Map();
  for (const f of ["topics.json", "topics-a2.json"]) {
    for (const t of JSON.parse(readFileSync(join(vocabDir, f), "utf8")).topics) for (const id of t.words) map.set(id, t);
  }
  return map;
}

const tokens = (s) => s.toLowerCase().split(/[^a-z]+/).filter(Boolean);

/** Pictures whose name or keywords contain the headword as a whole word. */
function suggest(headword) {
  const hw = headword.toLowerCase();
  return catalog
    .filter((c) => tokens(c.name).includes(hw) || c.keywords.some((k) => k.toLowerCase() === hw))
    .slice(0, 6)
    .map((c) => c.name);
}

if (cmd === "candidates") {
  const level = (args[0] ?? "A1").toUpperCase();
  const topicFilter = args[1];
  const done = new Set([...images.images.map((e) => e.id), ...images.skipped.map((e) => e.id)]);
  const topics = topicsOf();
  const list = [...studyWords().values()]
    .filter((w) => w.level === level && !done.has(w.id))
    .filter((w) => ["noun", "verb", "adjective"].includes(w.meanings[0].pos))
    .map((w) => ({
      id: w.id,
      headword: w.headword,
      firstMeaning: `${w.meanings[0].pos}: ${w.meanings[0].vi}`,
      otherMeanings: w.meanings.slice(1).map((m) => `${m.pos}: ${m.vi}`),
      topic: topics.get(w.id)?.id ?? null,
      suggestions: suggest(w.headword),
    }))
    .filter((w) => !topicFilter || w.topic === topicFilter)
    .sort((a, b) => (a.topic ?? "").localeCompare(b.topic ?? "") || b.suggestions.length - a.suggestions.length);
  console.log(JSON.stringify({ level, remaining: list.length, words: list }, null, 1));
} else if (cmd === "search") {
  const q = args.join(" ").toLowerCase();
  const hits = catalog.filter((c) => c.name.includes(q.replace(/\s+/g, "-")) || c.keywords.some((k) => k.toLowerCase().includes(q)));
  console.log(JSON.stringify(hits.map((c) => ({ name: c.name, group: c.group, keywords: c.keywords })), null, 1));
} else if (cmd === "fetch") {
  mkdirSync(outDir, { recursive: true });
  for (const name of args) {
    const c = catalog.find((x) => x.name === name);
    if (!c) {
      console.error(`Not in catalog: ${name} (use "search" to find the right name)`);
      process.exitCode = 1;
      continue;
    }
    const file = join(outDir, `${name}.svg`);
    if (existsSync(file)) {
      console.log(`have ${name}`);
      continue;
    }
    const url = `https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/${c.path.split("/").map(encodeURIComponent).join("/")}`;
    const res = await fetch(url);
    const text = await res.text();
    if (!res.ok || !text.trimStart().startsWith("<svg")) {
      console.error(`Download failed for ${name}: HTTP ${res.status}`);
      process.exitCode = 1;
      continue;
    }
    writeFileSync(file, text);
    console.log(`saved ${name}`);
  }
} else {
  console.log("Usage: npm run images -- candidates A1 [topic] | search <keyword> | fetch <name>…");
}
