import type { KoExercise } from "@/lib/ko/grammar";

/** A multiple-choice exercise; `sentence` is Korean with ___ for the gap. */
export const c = (prompt: string, sentence: string | undefined, options: string[], answer: number, explain: string): KoExercise => ({
  type: "choice",
  prompt,
  ...(sentence ? { sentence } : {}),
  options,
  answer,
  explain,
});

/** A sentence-order exercise: phrases in their most natural order, predicate last. */
export const o = (vi: string, words: string[], explain?: string): KoExercise => ({ type: "order", vi, words, ...(explain ? { explain } : {}) });
