"use client";

import { useState } from "react";
import { Explain } from "@/components/grammar/rich-text";

type Q = { prompt: string; options: string[]; answer: number; explain: string };

/** A few quick questions at the end of a guide: pick, see right or wrong, read why. */
export function GuideQuiz({ questions }: { questions: Q[] }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null));
  const done = picked.filter((p) => p !== null).length;
  const right = picked.filter((p, i) => p === questions[i].answer).length;
  return (
    <section aria-labelledby="quiz-heading" className="mt-10 rounded-2xl border border-line bg-sheet p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="quiz-heading" className="text-lg font-semibold">
          Kiểm tra nhanh
        </h2>
        <span className="text-sm text-ink-soft tabular-nums" aria-live="polite">
          {done === questions.length ? `Đúng ${right}/${questions.length}` : `${done}/${questions.length}`}
        </span>
      </div>
      <ol className="mt-4 flex flex-col gap-6">
        {questions.map((q, i) => {
          const p = picked[i];
          return (
            <li key={q.prompt}>
              <p className="font-medium text-pretty">
                <span className="mr-1 text-ink-soft tabular-nums">{i + 1}.</span>
                <Explain text={q.prompt} />
              </p>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                {q.options.map((o, j) => {
                  const state = p === null ? "idle" : j === q.answer ? "right" : j === p ? "wrong" : "idle";
                  return (
                    <button
                      key={o}
                      type="button"
                      disabled={p !== null}
                      onClick={() => setPicked((all) => all.map((x, k) => (k === i ? j : x)))}
                      className={`min-h-11 rounded-xl border px-4 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                        state === "right"
                          ? "border-correct bg-correct/10 text-correct"
                          : state === "wrong"
                            ? "border-mistake bg-mistake/10 text-mistake"
                            : "border-line hover:border-accent disabled:opacity-60"
                      }`}
                    >
                      <Explain text={o} />
                    </button>
                  );
                })}
              </div>
              {p !== null ? (
                <p className={`mt-2 text-sm text-pretty ${p === q.answer ? "text-correct" : "text-mistake"}`}>
                  {p === q.answer ? "Đúng. " : "Chưa đúng. "}
                  <span className="text-ink">
                    <Explain text={q.explain} />
                  </span>
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
      {done === questions.length ? (
        <button type="button" onClick={() => setPicked(questions.map(() => null))} className="mt-6 text-sm font-medium text-accent hover:underline">
          Làm lại
        </button>
      ) : null}
    </section>
  );
}
