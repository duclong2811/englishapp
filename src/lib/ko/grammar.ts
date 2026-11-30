// Korean beginner grammar: lesson format and helpers.
// In Korean examples, [[…]] marks the grammar point. In Vietnamese text, **…** is emphasis.

import { decompose } from "./hangul";

export type KoExample = { ko: string; vi: string; note?: string };

export type KoGrammarSection = {
  heading: string;
  body: string[];
  table?: { head: string[]; rows: string[][] };
  examples: KoExample[];
};

export type KoExercise =
  | {
      type: "choice";
      /** Vietnamese instruction. */
      prompt: string;
      /** Korean sentence with ___ for the gap, when the question is about a sentence. */
      sentence?: string;
      options: string[];
      answer: number;
      explain: string;
    }
  | {
      type: "order";
      /** Vietnamese sentence to build. */
      vi: string;
      /** The Korean sentence in its most natural order, one phrase per item. The last item is the predicate. */
      words: string[];
      explain?: string;
    };

export type KoGrammarLesson = {
  id: string;
  title: string;
  summary: string;
  sections: KoGrammarSection[];
  mistakes: { wrong: string; right: string; why: string }[];
  exercises: KoExercise[];
};

/** `level`: 1 = Sơ cấp 1 (TOPIK 1), 2 = Sơ cấp 2 (TOPIK 2). */
export type KoGrammarUnit = { id: string; title: string; level?: 1 | 2; lessons: KoGrammarLesson[] };

/** True when the syllable ends in a final consonant (받침). */
export function hasFinal(syllable: string) {
  const d = decompose(syllable);
  return d !== null && d.final !== "";
}

/** Particle pairs that depend on the final consonant of the word before: [after a final consonant, after a vowel]. */
export const PARTICLE_PAIRS: [string, string][] = [
  ["은", "는"],
  ["이", "가"],
  ["을", "를"],
  ["과", "와"],
  ["이에요", "예요"],
  ["이었어요", "였어요"],
  ["이고", "고"],
  ["이지만", "지만"],
];

/** The right particle for the word just before ___ in a sentence, if the options are one of the pairs. */
export function expectedParticle(sentence: string, options: string[]): string | null {
  const pair = PARTICLE_PAIRS.find((p) => options.length === 2 && options.includes(p[0]) && options.includes(p[1]));
  if (!pair) return null;
  const i = sentence.indexOf("___");
  const before = sentence.slice(0, i).trimEnd();
  if (before.length !== sentence.slice(0, i).length) return null; // a space before the gap: not attached
  const last = before.at(-1);
  if (!last || decompose(last) === null) return null;
  return hasFinal(last) ? pair[0] : pair[1];
}

/**
 * An order answer is right when it uses every phrase and keeps the predicate last: Korean marks
 * roles with particles, so the phrases before the predicate can move.
 */
export function orderIsRight(answer: string[], words: string[]) {
  if (answer.length !== words.length) return false;
  if (answer.at(-1) !== words.at(-1)) return false;
  return [...answer].sort().join("|") === [...words].sort().join("|");
}
