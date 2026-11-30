// Practice questions over written Korean words: word → meaning, meaning → word, listen → word.

import type { HangulQuestion } from "./hangul-quiz";

export type QuizWord = { id: string; word: string; meaning: string; spoken?: string };

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function choice(answer: string, pool: string[]) {
  const others = shuffle([...new Set(pool.filter((p) => p !== answer))]).slice(0, 3);
  if (others.length < 3) return null;
  const options = shuffle([answer, ...others]);
  return { options, answer: options.indexOf(answer) };
}

/** `words`: the words to ask about; `pool`: words to take wrong options from (defaults to `words`). */
export function buildWordQuiz(words: QuizWord[], canListen: boolean, size = 10, pool: QuizWord[] = words): HangulQuestion[] {
  const picked = shuffle(words).slice(0, size);
  const kinds = canListen ? ["meaning", "word", "listen"] : ["meaning", "word"];
  const out: HangulQuestion[] = [];
  picked.forEach((w, i) => {
    const kind = kinds[i % kinds.length];
    const read = w.spoken ? ` [${w.spoken}]` : "";
    if (kind === "meaning") {
      const c = choice(w.meaning, pool.map((x) => x.meaning));
      if (c) out.push({ id: w.id, prompt: "Từ này nghĩa là gì?", show: w.word, ...c, optionsKorean: false, explain: `${w.word}${read}: ${w.meaning}.` });
    } else {
      const c = choice(w.word, pool.map((x) => x.word));
      if (!c) return;
      if (kind === "word") out.push({ id: w.id, prompt: `Từ nào nghĩa là "${w.meaning}"?`, say: w.word, ...c, optionsKorean: true, explain: `${w.word}${read}: ${w.meaning}.` });
      else out.push({ id: w.id, prompt: "Nghe và chọn từ đúng", listen: w.word, ...c, optionsKorean: true, explain: `${w.word}${read}: ${w.meaning}.` });
    }
  });
  return out;
}
