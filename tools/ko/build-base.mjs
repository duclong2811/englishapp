// Builds src/content/ko/vocab/base.json from tools/ko/nikl-2003.tsv (see tools/ko/SOURCE.md).
// Run: node tools/ko/build-base.mjs
import { readFileSync, writeFileSync } from "node:fs";

const POS = { 명: "noun", 동: "verb", 형: "adjective", 부: "adverb", 대: "pronoun", 수: "numeral", 관: "determiner", 감: "interjection", 의: "bound-noun", 보: "auxiliary", 고: "proper-noun", 불: "contraction" };
const CJK = /[㐀-鿿豈-﫿]/;

const rows = readFileSync(new URL("./nikl-2003.tsv", import.meta.url), "utf8")
  .split("\n")
  .slice(1)
  .filter((l) => l.trim())
  .map((l) => {
    const [rank, raw, pos, gloss, grade] = l.split("\t");
    // The source writes rare characters as HTML entities and has stray soft hyphens.
    const clean = gloss.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\u00ad/g, "").trim();
    return { rank: Number(rank) || 99999, raw, pos: POS[pos], gloss: clean, grade };
  });
for (const r of rows) if (!r.pos) throw new Error(`Unknown part of speech in ${r.raw}`);

// One entry per written form (word + homograph number); several rows = several parts of speech.
const byRaw = new Map();
for (const r of rows) {
  const e = byRaw.get(r.raw);
  if (!e) byRaw.set(r.raw, { ...r, pos: [r.pos] });
  else {
    if (!e.pos.includes(r.pos)) e.pos.push(r.pos);
    if (r.grade < e.grade) e.grade = r.grade;
    if (r.rank < e.rank) e.rank = r.rank;
    // Keep the note of every part of speech (바람: "눈이 오는 ~에" and "~이 불다").
    if (r.gloss && r.gloss !== e.gloss) e.gloss = e.gloss ? `${e.gloss} / ${r.gloss}` : r.gloss;
  }
}

const entries = [...byRaw.values()].map((e) => {
  const m = /^(.*?)(\d+)$/.exec(e.raw);
  const word = m ? m[1] : e.raw;
  const num = m ? m[2] : undefined;
  // "感謝-" (the 감사 of 감사하다), "-醬" (the 장 of 된장), "間. 서울과 부산 ~" → 間 and a note.
  const hanja = CJK.test(e.gloss) ? e.gloss.split(/[.\s]/)[0] : undefined;
  const note = CJK.test(e.gloss) ? e.gloss.split(". ")[1] : e.gloss || undefined;
  return { word, num, pos: e.pos, hanja, note, grade: e.grade, rank: e.rank };
});

// Id: the word itself, or word-number when the list has several homographs of it.
const count = new Map();
for (const e of entries) count.set(e.word, (count.get(e.word) ?? 0) + 1);
const out = entries
  .map(({ word, num, ...rest }) => ({ id: count.get(word) > 1 && num ? `${word}-${num}` : word, word, ...rest }))
  .sort((a, b) => a.grade.localeCompare(b.grade) || a.rank - b.rank);

const ids = new Set();
for (const e of out) {
  if (ids.has(e.id)) throw new Error(`Duplicate id ${e.id}`);
  ids.add(e.id);
}
writeFileSync(
  new URL("../../src/content/ko/vocab/base.json", import.meta.url),
  JSON.stringify({ source: "국립국어원 한국어 학습용 어휘 목록 (2003), KOGL Type 1. See tools/ko/SOURCE.md.", entries: out }, null, 0).replace(/\},\{/g, "},\n{") + "\n",
);
const by = (g) => out.filter((e) => e.grade === g).length;
console.log(`${out.length} entries (A ${by("A")}, B ${by("B")}, C ${by("C")})`);
