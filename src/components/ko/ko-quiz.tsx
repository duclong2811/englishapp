"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { speakKorean } from "@/lib/ko/speech";
import type { HangulQuestion } from "@/lib/ko/hangul-quiz";
import { KoSpeakButton, useKoreanVoice } from "./ko-speak";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-6 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export type KoQuestion = HangulQuestion;

/** Multiple-choice practice for Korean: one question per screen, keys 1–4, score at the end. */
export function KoQuiz({
  build,
  intro,
  onFinish,
  next,
}: {
  build: (canListen: boolean) => KoQuestion[];
  intro: string;
  onFinish?: (percent: number, missedIds: string[]) => void;
  next?: { href: string; title: string } | null;
}) {
  const canListen = useKoreanVoice();
  const [quiz, setQuiz] = useState<KoQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const promptRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const q = quiz?.[index];

  function start() {
    setQuiz(build(canListen));
    setIndex(0);
    setChosen(null);
    setRight(0);
    setMissed([]);
    setDone(false);
  }

  function choose(i: number) {
    if (!q || chosen !== null) return;
    setChosen(i);
    if (i === q.answer) setRight((r) => r + 1);
    else if (q.id) setMissed((m) => [...m, q.id!]);
  }

  function nextQuestion() {
    if (!quiz) return;
    if (index + 1 >= quiz.length) {
      onFinish?.(Math.round((right / quiz.length) * 100), missed);
      setDone(true);
      return;
    }
    setChosen(null);
    setIndex((n) => n + 1);
  }

  useEffect(() => {
    if (!quiz || done) return;
    if (chosen !== null) nextRef.current?.focus();
    else promptRef.current?.focus();
  }, [chosen, index, quiz, done]);

  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });
  useEffect(() => {
    if (!quiz || done) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        chooseRef.current(Number(e.key) - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [quiz, done]);

  if (!quiz) {
    return (
      <section aria-labelledby="practice-heading" className="mt-10 rounded-2xl border border-line bg-sheet p-6">
        <h2 id="practice-heading" className="text-lg font-semibold">
          Luyện tập
        </h2>
        <p className="mt-1 text-ink-soft text-pretty">{intro}</p>
        <button type="button" onClick={start} className={`${primary} mt-4`}>
          Bắt đầu luyện tập
        </button>
      </section>
    );
  }

  if (done) {
    const pct = Math.round((right / quiz.length) * 100);
    return (
      <section aria-live="polite" className="mt-10 rounded-2xl border border-line bg-sheet p-6">
        <h2 className="text-2xl font-semibold">
          Đúng {right}/{quiz.length} câu
        </h2>
        <p className="mt-2 text-ink-soft">{pct >= 80 ? "Bạn đã nắm bài này." : "Đọc lại bảng chữ phía trên rồi luyện thêm một lượt nhé."}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {next && pct >= 80 ? (
            <Link href={next.href} className={primary}>
              Bài tiếp: {next.title}
            </Link>
          ) : null}
          <button type="button" onClick={start} className={pct >= 80 ? secondary : primary}>
            Luyện thêm một lượt
          </button>
        </div>
      </section>
    );
  }

  if (!q) return null;
  const answered = chosen !== null;
  const correct = answered && chosen === q.answer;

  return (
    <section aria-labelledby="hq-prompt" className="mt-10">
      <p className="mb-3 text-sm text-ink-soft tabular-nums">
        Câu {index + 1}/{quiz.length}
      </p>
      <div className="oli rounded-2xl border border-line p-6 sm:p-8">
        <h2 id="hq-prompt" ref={promptRef} tabIndex={-1} className="text-sm font-medium text-ink-soft outline-none">
          {q.prompt}
        </h2>
        {q.show ? (
          <p lang="ko" className="ko mt-4 text-center text-6xl font-medium sm:text-7xl">
            {q.show}
          </p>
        ) : null}
        {q.listen ? (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => speakKorean(q.listen!)}
              className={`${primary} min-h-14 px-8`}
              aria-label="Nghe"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9z" />
                <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
              </svg>
              <span className="ml-2">Nghe</span>
            </button>
          </div>
        ) : null}
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answer;
          const isChosen = i === chosen;
          let tone = "border-line bg-sheet hover:border-accent";
          if (answered && isAnswer) tone = "border-correct bg-correct/15";
          else if (answered && isChosen) tone = "border-mistake bg-mistake/15";
          else if (answered) tone = "border-line bg-sheet opacity-50";
          return (
            <li key={`${index}-${opt}`}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={answered}
                aria-pressed={isChosen}
                className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
              >
                <span aria-hidden="true" className="hidden size-7 shrink-0 place-items-center rounded-md border border-current text-sm tabular-nums opacity-70 [@media(pointer:fine)]:grid">
                  {i + 1}
                </span>
                <span lang={q.optionsKorean ? "ko" : undefined} className={`min-w-0 flex-1 ${q.optionsKorean ? "ko text-2xl" : "text-lg font-medium"}`}>
                  {opt}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {answered ? (
        <div aria-live="polite" className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-6 border-t border-line bg-paper/95 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
          <p className={`font-semibold ${correct ? "text-correct" : "text-mistake"}`}>{correct ? "Đúng rồi." : `Chưa đúng. Đáp án: ${q.options[q.answer]}`}</p>
          <p className="mt-1 flex items-center gap-2 text-pretty">
            <span>{q.explain}</span>
            {q.say ?? q.show ?? q.listen ? <KoSpeakButton text={(q.say ?? q.show ?? q.listen)!} /> : null}
          </p>
          <button ref={nextRef} type="button" onClick={nextQuestion} className={`${primary} mt-3 w-full sm:w-auto`}>
            {index + 1 < quiz.length ? "Câu tiếp theo" : "Xem kết quả"}
          </button>
        </div>
      ) : (
        <p className="mt-4 hidden text-center text-xs text-ink-soft [@media(pointer:fine)]:block">Phím tắt: 1–4 để chọn</p>
      )}
    </section>
  );
}
