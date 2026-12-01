"use client";

import { recordActivity } from "@/lib/habit/activity";

import { useState } from "react";
import { koSrs } from "@/lib/ko/srs";
import type { KoCard } from "@/lib/ko/vocab";
import { buildWordQuiz } from "@/lib/ko/word-quiz";
import { KoQuiz } from "./ko-quiz";
import { KoWordDetails, KoWordFront } from "./ko-word-card";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-6 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Learn a set of ten words: one card at a time, then a short quiz that schedules them for review. */
export function KoLearnSet({ cards, pool, next }: { cards: KoCard[]; pool: { id: string; word: string; meaning: string }[]; next: { href: string; title: string } | null }) {
  const [index, setIndex] = useState(0);
  const [quiz, setQuiz] = useState(false);
  const card = cards[index];
  const quizWords = cards.map((c) => ({ id: c.id, word: c.word, meaning: c.meanings[0].vi, spoken: c.spoken }));

  if (quiz) {
    return (
      <KoQuiz
        build={(canListen) => buildWordQuiz(quizWords, canListen, quizWords.length, pool)}
        intro="Kiểm tra nhanh các từ vừa học. Từ trả lời đúng sẽ hẹn ôn sau vài ngày, từ sai sẽ quay lại sớm hơn."
        onFinish={(_, missed) => {
          const wrong = new Set(missed);
          koSrs.recordResults(cards.map((c) => ({ id: c.id, correct: !wrong.has(c.id) })), new Date());
          recordActivity("words", cards.length);
        }}
        next={next}
      />
    );
  }

  return (
    <section aria-labelledby="card-heading" className="mt-6">
      <p className="text-sm text-ink-soft tabular-nums" id="card-heading">
        Từ {index + 1}/{cards.length}
      </p>
      <div className="oli mt-2 rounded-2xl border border-line p-6 sm:p-8">
        <KoWordFront card={card} />
        <div className="mt-5">
          <KoWordDetails card={card} />
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {index > 0 ? (
          <button type="button" onClick={() => setIndex((i) => i - 1)} className={secondary}>
            Từ trước
          </button>
        ) : null}
        {index + 1 < cards.length ? (
          <button type="button" onClick={() => setIndex((i) => i + 1)} className={primary}>
            Từ tiếp theo
          </button>
        ) : (
          <button type="button" onClick={() => setQuiz(true)} className={primary}>
            Kiểm tra {cards.length} từ
          </button>
        )}
        {index + 1 < cards.length ? (
          <button type="button" onClick={() => setQuiz(true)} className="min-h-11 self-center px-2 text-sm text-ink-soft hover:text-accent hover:underline">
            Đã biết, kiểm tra luôn
          </button>
        ) : null}
      </div>
    </section>
  );
}
