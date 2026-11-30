// Practice questions for the Hangul lessons, built from the lesson data.

import type { HangulLesson } from "@/content/ko/hangul";
import { compose, decompose } from "./hangul";

export type HangulQuestion = {
  /** Word id the question is about (vocabulary practice), to record what was missed. */
  id?: string;
  /** Vietnamese instruction. */
  prompt: string;
  /** What to look at (Korean or letters), shown large. */
  show?: string;
  /** Korean text to play instead of showing it. */
  listen?: string;
  /** What the speak button reads after answering (a syllable for a bare letter). */
  say?: string;
  options: string[];
  /** Options are Korean text (Hangul face) or plain text. */
  optionsKorean: boolean;
  answer: number;
  explain: string;
};

export const QUIZ_SIZE = 10;

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The answer plus up to three distinct distractors, shuffled. Null when there are not enough. */
function choice(answer: string, pool: string[]): { options: string[]; answer: number } | null {
  const others = shuffle([...new Set(pool.filter((p) => p !== answer))]).slice(0, 3);
  if (others.length < 3) return null;
  const options = shuffle([answer, ...others]);
  return { options, answer: options.indexOf(answer) };
}

/** Final letter → the sound it is read with. */
export const FINAL_SOUND: Record<string, string> = {
  ㄱ: "[k]", ㅋ: "[k]", ㄲ: "[k]", ㄳ: "[k]", ㄺ: "[k]",
  ㄴ: "[n]", ㄵ: "[n]", ㄶ: "[n]",
  ㄷ: "[t]", ㅅ: "[t]", ㅆ: "[t]", ㅈ: "[t]", ㅊ: "[t]", ㅌ: "[t]", ㅎ: "[t]",
  ㄹ: "[l]", ㄼ: "[l]", ㄽ: "[l]", ㄾ: "[l]", ㅀ: "[l]",
  ㅁ: "[m]", ㄻ: "[m]",
  ㅂ: "[p]", ㅍ: "[p]", ㅄ: "[p]", ㄿ: "[p]",
  ㅇ: "[ng]",
};
const SOUNDS = ["[k]", "[n]", "[t]", "[l]", "[m]", "[p]", "[ng]"];
/** Real one-syllable words to practise final sounds with. */
const FINAL_WORDS = ["책", "밖", "부엌", "산", "옷", "빛", "낮", "꽃", "밭", "물", "밤", "밥", "앞", "방", "닭", "값", "삶"];

const BASIC_INITIALS = ["ㄱ", "ㄴ", "ㄷ", "ㄹ", "ㅁ", "ㅂ", "ㅅ", "ㅇ", "ㅈ", "ㅎ"];
const BASIC_MEDIALS = ["ㅏ", "ㅑ", "ㅓ", "ㅕ", "ㅗ", "ㅛ", "ㅜ", "ㅠ", "ㅡ", "ㅣ"];
const SIMPLE_FINALS = ["", "", "ㄱ", "ㄴ", "ㄹ", "ㅁ", "ㅂ", "ㅇ"];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const parts = (s: string) => {
  const d = decompose(s)!;
  return [d.initial, d.medial, d.final].filter(Boolean).join(" + ");
};

function meaningQuestions(lesson: HangulLesson): HangulQuestion[] {
  const out: HangulQuestion[] = [];
  for (const w of lesson.words) {
    const c = choice(w.vi, lesson.words.map((x) => x.vi));
    if (c) out.push({ prompt: "Từ này nghĩa là gì?", show: w.ko, ...c, optionsKorean: false, explain: `${w.ko} nghĩa là "${w.vi}".` });
  }
  return out;
}

/** All questions a lesson can ask; a session takes QUIZ_SIZE of them at random. */
export function questionPool(lesson: HangulLesson, canListen: boolean): HangulQuestion[] {
  const out: HangulQuestion[] = [];
  if (lesson.quiz === "letters" && lesson.letters) {
    const letters = lesson.letters;
    for (const l of letters) {
      const r = choice(l.roman, letters.map((x) => x.roman));
      if (r) out.push({ prompt: "Chữ này đọc là gì?", show: l.char, say: l.say, ...r, optionsKorean: false, explain: `${l.char} đọc là "${l.roman}". ${l.hint}` });
      const c = choice(l.char, letters.map((x) => x.char));
      if (c) out.push({ prompt: `Chữ nào đọc là "${l.roman}"?`, say: l.say, ...c, optionsKorean: true, explain: `"${l.roman}" viết là ${l.char}.` });
      if (canListen) {
        const s = choice(l.say, letters.map((x) => x.say));
        if (s) out.push({ prompt: "Nghe và chọn chữ đúng", listen: l.say, ...s, optionsKorean: true, explain: `Bạn vừa nghe ${l.say} (${l.char}).` });
      }
    }
  }
  if (lesson.quiz === "blocks") {
    for (let n = 0; n < 12; n++) {
      const i = pick(BASIC_INITIALS);
      const m = pick(BASIC_MEDIALS);
      const f = pick(SIMPLE_FINALS);
      const answer = compose(i, m, f);
      const wrong = [compose(pick(BASIC_INITIALS), m, f), compose(i, pick(BASIC_MEDIALS), f), compose(i, m, pick(SIMPLE_FINALS)), compose(pick(BASIC_INITIALS), pick(BASIC_MEDIALS), f)];
      const c = choice(answer, wrong);
      const label = [i, m, f].filter(Boolean).join(" + ");
      if (c) out.push({ prompt: `${label} ghép thành chữ nào?`, say: answer, ...c, optionsKorean: true, explain: `${label} = ${answer}.` });
      const r = choice(parts(answer), wrong.map(parts));
      if (r) out.push({ prompt: "Chữ này gồm những chữ cái nào?", show: answer, ...r, optionsKorean: true, explain: `${answer} = ${parts(answer)}.` });
    }
  }
  if (lesson.quiz === "finals") {
    for (const word of FINAL_WORDS) {
      const last = word[word.length - 1];
      const sound = FINAL_SOUND[decompose(last)!.final];
      const c = choice(sound, SOUNDS);
      if (c) out.push({ prompt: `Âm cuối của ${word} đọc là gì?`, show: word, ...c, optionsKorean: false, explain: `Chữ ${decompose(last)!.final} ở đáy đọc là ${sound}.` });
    }
  }
  if (lesson.quiz === "rules" && lesson.rules) {
    for (const rule of lesson.rules) {
      for (const e of rule.examples) {
        const options = shuffle([e.spoken, ...e.wrong].map((x) => `[${x}]`));
        out.push({
          prompt: "Từ này đọc thực tế thế nào?",
          show: e.ko,
          options,
          answer: options.indexOf(`[${e.spoken}]`),
          optionsKorean: true,
          explain: `${rule.title}: ${e.ko} đọc là [${e.spoken}] (${e.vi}).`,
        });
      }
    }
  }
  return [...out, ...meaningQuestions(lesson)];
}

export function buildHangulQuiz(lesson: HangulLesson, canListen: boolean, size = QUIZ_SIZE): HangulQuestion[] {
  return shuffle(questionPool(lesson, canListen)).slice(0, size);
}
