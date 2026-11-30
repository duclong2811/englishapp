"use client";

import { buildWordQuiz, type QuizWord } from "@/lib/ko/word-quiz";
import { KoQuiz } from "./ko-quiz";

export function KoWordPractice({ words }: { words: QuizWord[] }) {
  if (words.length < 4) return null;
  return (
    <KoQuiz
      build={(canListen) => buildWordQuiz(words, canListen)}
      intro="10 câu: nhìn từ chọn nghĩa, nhìn nghĩa chọn từ, và nghe chọn từ khi máy có giọng tiếng Hàn."
    />
  );
}
