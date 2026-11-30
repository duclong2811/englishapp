// Answer checking for typed Korean: spacing (띄어쓰기) and punctuation are ignored, since
// learners often get spacing wrong and it does not change what they meant.

const key = (s: string) => s.replace(/\[\[|\]\]/g, "").replace(/[\s.,!?~…'"“”‘’·]/g, "");

export function koIsRight(input: string, answers: string[]) {
  const k = key(input);
  return k.length > 0 && answers.some((a) => key(a) === k);
}

/** The accepted answer closest to the input, with the phrases the learner missed marked. */
export function koClosest(input: string, answers: string[]) {
  const given = key(input);
  const score = (a: string) => {
    const words = a.split(/\s+/).filter(Boolean);
    return words.filter((w) => given.includes(key(w))).length / Math.max(1, words.length);
  };
  const answer = answers.reduce((best, a) => (score(a) > score(best) ? a : best), answers[0]);
  const words = answer.split(/\s+/).filter(Boolean).map((text) => ({ text, ok: given.includes(key(text)) }));
  return { answer, result: { score: score(answer), words } };
}
