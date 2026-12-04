/**
 * Search for Tra câu. Runs in the browser over public/data/phrases.json, so it
 * must stay free of server imports. Vietnamese is matched with or without
 * diacritics ("xin loi" finds "Xin lỗi").
 */

/** One entry of the search index (written by tools/phrases/emit.mjs). */
export type PhraseHit = { id: string; vi: string; en: string; topic: string; level: string; alts: string[]; also: string[] };

/** Lowercase, no diacritics, đ → d, punctuation as spaces. */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** The page address for a Vietnamese phrase: "Xin lỗi vì đến muộn" → "xin-loi-vi-den-muon". */
export function slugify(text: string): string {
  return fold(text).replace(/ /g, "-");
}

type Prepared = { hit: PhraseHit; main: string; vi: string; en: string };

const cache = new WeakMap<PhraseHit[], Prepared[]>();

function prepare(index: PhraseHit[]): Prepared[] {
  let p = cache.get(index);
  if (!p) {
    p = index.map((hit) => ({
      hit,
      main: ` ${fold(hit.vi)} `,
      vi: ` ${[hit.vi, ...hit.also].map(fold).join(" | ")} `,
      en: ` ${[hit.en, ...hit.alts].map(fold).join(" | ")} `,
    }));
    cache.set(index, p);
  }
  return p;
}

/**
 * Entries where every word of the query appears (Vietnamese or English side).
 * Whole-phrase and whole-word matches rank first, then shorter phrases.
 */
export function searchPhrases(index: PhraseHit[], query: string, limit = 30): PhraseHit[] {
  const q = fold(query);
  if (!q) return [];
  const words = q.split(" ");
  const scored: { hit: PhraseHit; score: number }[] = [];
  for (const p of prepare(index)) {
    let score = 0;
    for (const side of [p.vi, p.en]) {
      if (!words.every((w) => side.includes(w))) continue;
      let s = 1;
      if (side.includes(` ${q} `)) s += 4;
      else if (side.includes(q)) s += 2;
      s += words.filter((w) => side.includes(` ${w} `)).length / words.length;
      score = Math.max(score, s);
    }
    // The page's own wording beats a match on one of its other wordings.
    if (score && p.main.includes(` ${q} `)) score += p.main.startsWith(` ${q} `) ? 2 : 1;
    if (score) scored.push({ hit: p.hit, score: score - p.hit.vi.length / 1000 });
  }
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.hit);
}
