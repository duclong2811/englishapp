// Checks for the Korean vocabulary batches GPT writes. Used by the tests; returns problems
// as readable strings so a failing test says exactly what to fix.

import { decompose } from "./hangul";
import { HANGUL_WORD, HAS_HANGUL, type KoBaseEntry, type KoBatch } from "./vocab-schema";

const CJK = /[㐀-鿿豈-﫿\u{20000}-\u{2ffff}]/u;
const TONES = /[̣̀́̃̉]/g;

/** "Hòa" and "hoà" are the same syllable: compare letters and tone separately, ignoring case. */
export function syllableKey(s: string) {
  const d = s.normalize("NFD").toLowerCase();
  const tone = (d.match(TONES) ?? []).join("");
  return `${d.replace(TONES, "").normalize("NFC")}|${tone}`;
}

export type Readings = Record<string, { vi: string[] }>;

const ENDS = /[.?!…]["”']?$/;

export function checkKoBatch(batch: KoBatch, base: Map<string, KoBaseEntry>, readings: Readings, extra: Record<string, string[]>): string[] {
  const problems: string[] = [];
  const add = (id: string, msg: string) => problems.push(`${id}: ${msg}`);

  for (const e of batch.entries) {
    const b = base.get(e.id);
    if (!b) {
      add(e.id, "not in base.json");
      continue;
    }
    if (b.grade !== batch.grade) add(e.id, `is grade ${b.grade}, not ${batch.grade}`);

    for (const m of e.meanings) {
      if (!b.pos.includes(m.pos)) add(e.id, `part of speech "${m.pos}" is not one of ${b.pos.join(", ")}`);
      if (HAS_HANGUL.test(m.vi)) add(e.id, `meaning "${m.vi}" contains Korean`);
    }

    // Hán Việt: required exactly when base.json gives Chinese characters, one syllable per character.
    const chars = [...(b.hanja ?? "")].filter((c) => CJK.test(c));
    if (chars.length && !e.hanViet) add(e.id, `needs hanViet for ${b.hanja}`);
    if (!chars.length && e.hanViet) add(e.id, "has hanViet but base.json gives no Chinese characters");
    if (chars.length && e.hanViet) {
      const syllables = e.hanViet.trim().split(/\s+/);
      if (syllables.length !== chars.length) add(e.id, `hanViet "${e.hanViet}" has ${syllables.length} syllables for ${chars.length} characters (${chars.join("")})`);
      else
        chars.forEach((c, i) => {
          const known = [...(readings[c]?.vi ?? []), ...(extra[c] ?? [])].map(syllableKey);
          if (known.length && !known.includes(syllableKey(syllables[i])))
            add(e.id, `"${syllables[i]}" is not a Hán Việt reading of ${c} (known: ${[...(readings[c]?.vi ?? []), ...(extra[c] ?? [])].join(", ")})`);
        });
    }

    if (e.spoken !== undefined) {
      if (!HANGUL_WORD.test(b.word)) add(e.id, "spoken is only for words written in Hangul");
      else if (e.spoken === b.word) add(e.id, "spoken is the same as the spelling; leave it out");
      else if (e.spoken.length !== b.word.length) add(e.id, `spoken "${e.spoken}" has a different number of syllables than ${b.word}`);
    }

    for (const ex of e.examples) {
      if (!HAS_HANGUL.test(ex.ko)) add(e.id, `example "${ex.ko}" has no Korean`);
      if (!ENDS.test(ex.ko.trim())) add(e.id, `example "${ex.ko}" should end with . ? or !`);
      if (HAS_HANGUL.test(ex.vi)) add(e.id, `translation "${ex.vi}" contains Korean`);
      if (!ENDS.test(ex.vi.trim())) add(e.id, `translation "${ex.vi}" should end with . ? or !`);
      if (!usesWord(b, ex.ko)) add(e.id, `example "${ex.ko}" does not seem to use ${b.word}`);
    }
  }

  const ids = batch.entries.map((e) => e.id);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) problems.push(`duplicate ids in batch: ${dup.join(", ")}`);
  return problems;
}

/**
 * Nouns appear as written (particles follow them). Verbs and adjectives conjugate, and a
 * one-syllable stem can change (하다 → 해요, 듣다 → 들어요), so for them it is enough that
 * the first syllable, or a syllable with the same first consonant, appears.
 */
function usesWord(b: KoBaseEntry, sentence: string) {
  const word = b.word.replace(/[^가-힣]/g, "");
  if (!word) return true;
  const nounLike = b.pos.every((p) => p === "noun" || p === "proper-noun" || p === "numeral" || p === "pronoun");
  if (nounLike && word.length > 1) return sentence.includes(word);
  const stem = word.length > 1 && word.endsWith("다") ? word.slice(0, -1) : word;
  if (sentence.includes(stem)) return true;
  const first = decompose(stem[0]);
  return [...sentence].some((ch) => {
    const d = decompose(ch);
    return d !== null && first !== null && d.initial === first.initial;
  });
}
