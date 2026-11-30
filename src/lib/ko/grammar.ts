// Korean grammar helpers: final consonants, particle pairs and word order.

import { decompose } from "./hangul";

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
