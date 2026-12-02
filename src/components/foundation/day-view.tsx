"use client";

import { recordActivity } from "@/lib/habit/activity";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Practice, type Outcome } from "@/components/grammar/practice";
import { Explain } from "@/components/grammar/rich-text";
import { SpeakButton } from "@/components/speak-button";
import { LearnSet, type LearnWord } from "@/components/vocab/learn-set";
import { primaryButton } from "@/components/vocab/quiz-runner";
import { completeFoundationDay } from "@/lib/foundation/progress";
import type { FoundationDay } from "@/lib/foundation/schema";

function Pronunciation({ en, vi, ipa }: { en: string; vi: string; ipa?: string }) {
  return (
    <li className="flex items-start justify-between gap-3 border-b border-line py-2 last:border-0">
      <div>
        <p lang="en" className="en text-xl">{en}</p>
        {ipa && <p className="text-ink-soft" translate="no">{ipa}</p>}
        <p>{vi}</p>
      </div>
      <SpeakButton text={en} compact />
    </li>
  );
}

export function FoundationDayView({ day, words, last }: { day: FoundationDay; words: LearnWord[]; last: boolean }) {
  const [position, setPosition] = useState(0);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const step = day.steps[position];
  const total = day.steps.length;
  const next = () => setPosition((p) => p + 1);

  useEffect(() => {
    if (result || step.type !== "words") heading.current?.focus();
  }, [step, result]);

  function finish(outcomes: Outcome[]) {
    const correct = outcomes.filter((outcome) => outcome.right).length;
    completeFoundationDay(day.day, Math.round(correct / outcomes.length * 100));
    recordActivity("foundation");
    setResult({ correct, total: outcomes.length });
  }

  return (
    <article className="mx-auto max-w-[42rem]">
      <Link href="/foundation" className="back-link">← Bắt đầu từ số 0</Link>
      <header className="mb-5 mt-3">
        <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold tracking-tight outline-none text-balance">
          {result ? `Xong ngày ${day.day}` : `Ngày ${day.day} · ${day.title}`}
        </h1>
        <p className="mt-2 text-ink-soft">{result ? `Bạn làm đúng ${result.correct}/${result.total} câu.` : day.goal}</p>
        <div className="mt-4 flex items-center gap-3 text-sm text-ink-soft tabular-nums">
          <span>Bước {position + 1}/{total}</span>
          <progress className="h-2 min-w-0 flex-1 accent-accent" value={position + (result ? 1 : 0)} max={total} aria-label="Tiến độ trong ngày" />
        </div>
      </header>
      {result ? (
        <Link href={last ? "/lessons" : `/foundation/${day.day + 1}`} className={primaryButton}>
          {last ? "Bắt đầu A1" : `Sang ngày ${day.day + 1}`}
        </Link>
      ) : step.type === "words" ? (
        <LearnSet topic={{ id: "foundation", title: "Từ vựng hôm nay" }} setNumber={1} setCount={1}
          words={words} pool={words} next={null} embedded={{ exitHref: "/foundation", onContinue: next }} />
      ) : step.type === "quiz" ? (
        <Practice exercises={step.exercises} order={step.exercises.map((_, i) => i)} onFinish={finish} />
      ) : (
        <>
          <section className="oli space-y-4 rounded-2xl border border-line p-5 sm:p-7">
            {step.type === "explain" ? (
              <>
                <h2 className="text-xl font-semibold">{step.heading}</h2>
                {step.body.map((line) => <p key={line} className="leading-relaxed"><Explain text={line} /></p>)}
                {step.examples.length ? <ul>{step.examples.map((example) => <Pronunciation key={example.en} {...example} />)}</ul> : null}
              </>
            ) : step.type === "sound" ? (
              <>
                <h2 className="text-2xl font-semibold">Tập âm <span translate="no">{step.symbol}</span></h2>
                <p className="leading-relaxed">{step.howTo}</p>
                <p className="leading-relaxed">{step.likeVi}</p>
                <ul>{step.words.map((word) => <Pronunciation key={word.en} {...word} />)}</ul>
                {step.pairs?.length ? (
                  <div>
                    <h3 className="font-semibold">Nghe hai từ dễ nhầm</h3>
                    {step.pairs.map(([a, b]) => (
                      <div key={a + b} className="flex flex-wrap gap-x-5 gap-y-1">
                        {[a, b].map((word) => <span key={word} className="inline-flex items-center gap-1"><span lang="en" className="en text-xl">{word}</span><SpeakButton text={word} compact /></span>)}
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold">Bài ngữ pháp hôm nay</h2>
                <p>{step.note}</p>
                <Link href={`/lessons/${step.id}`} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center font-medium text-accent underline">Mở bài học trong tab mới</Link>
              </>
            )}
          </section>
          <button type="button" onClick={next} className={`mt-5 w-full sm:w-auto ${primaryButton}`}>Tiếp</button>
        </>
      )}
    </article>
  );
}
