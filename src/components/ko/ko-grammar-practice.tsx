"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { orderIsRight, type KoExercise } from "@/lib/ko/grammar";
import { koGrammarScores } from "@/lib/ko/grammar-progress";
import { KoSpeakButton } from "./ko-speak";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-6 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffles choice options and phrase chips for one run. */
function prepare(exercises: KoExercise[]) {
  return exercises.map((ex) =>
    ex.type === "choice" ? { ...ex, options: shuffle(ex.options), right: ex.options[ex.answer] } : { ...ex, pool: shuffle(ex.words), right: ex.words.join(" ") },
  );
}
type Prepared = ReturnType<typeof prepare>[number];

/** The grammar exercises of one lesson, one per screen; best score saved per lesson. */
export function KoGrammarPractice({ lessonId, exercises, next }: { lessonId: string; exercises: KoExercise[]; next: { href: string; title: string } | null }) {
  const [round, setRound] = useState<number | null>(null);
  const items = useMemo(() => (round === null ? [] : prepare(exercises)), [round, exercises]);
  const [index, setIndex] = useState(0);
  const [right, setRight] = useState(0);
  const [result, setResult] = useState<boolean | null>(null);
  const [built, setBuilt] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const q = items[index] as Prepared | undefined;

  useEffect(() => {
    if (result !== null) nextRef.current?.focus();
  }, [result]);

  function start() {
    setRound((r) => (r ?? 0) + 1);
    setIndex(0);
    setRight(0);
    setResult(null);
    setBuilt([]);
    setDone(false);
  }

  function answer(ok: boolean) {
    setResult(ok);
    if (ok) setRight((r) => r + 1);
  }

  function nextItem() {
    if (index + 1 >= items.length) {
      const total = items.length;
      koGrammarScores.save(lessonId, Math.round((right / total) * 100));
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    setResult(null);
    setBuilt([]);
    setChosen(null);
  }

  if (round === null) {
    return (
      <section aria-labelledby="kgp-heading" className="mt-10 rounded-2xl border border-line bg-sheet p-6">
        <h2 id="kgp-heading" className="text-lg font-semibold">
          Luyện tập
        </h2>
        <p className="mt-1 text-ink-soft text-pretty">{exercises.length} câu: chọn trợ từ, đuôi câu đúng và sắp xếp câu theo trật tự tiếng Hàn.</p>
        <button type="button" onClick={start} className={`${primary} mt-4`}>
          Bắt đầu luyện tập
        </button>
      </section>
    );
  }

  if (done) {
    const pct = Math.round((right / items.length) * 100);
    return (
      <section aria-live="polite" className="mt-10 rounded-2xl border border-line bg-sheet p-6">
        <h2 className="text-2xl font-semibold">
          Đúng {right}/{items.length} câu
        </h2>
        <p className="mt-2 text-ink-soft">{pct >= 80 ? "Bạn đã nắm bài này." : "Xem lại phần lỗi thường gặp phía trên rồi luyện thêm một lượt nhé."}</p>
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
  const answered = result !== null;

  return (
    <section aria-labelledby="kgp-prompt" className="mt-10">
      <p className="mb-3 text-sm text-ink-soft tabular-nums">
        Câu {index + 1}/{items.length}
      </p>
      <div className="oli rounded-2xl border border-line p-6 sm:p-8">
        <h2 id="kgp-prompt" className="text-sm font-medium text-ink-soft">
          {q.type === "choice" ? q.prompt : "Sắp xếp thành câu tiếng Hàn"}
        </h2>
        {q.type === "choice" && q.sentence ? (
          <p lang="ko" className="ko mt-4 text-3xl leading-snug text-pretty sm:text-4xl">
            {q.sentence.split("___")[0]}
            <span className={`inline-block min-w-[2.5em] border-b-2 px-1 text-center ${answered ? (result ? "border-correct text-correct" : "border-mistake text-mistake") : "border-ink-soft"}`}>
              {answered ? q.right : <span className="sr-only">chỗ trống</span>}
            </span>
            {q.sentence.split("___")[1]}
          </p>
        ) : null}
        {q.type === "order" ? (
          <>
            <p className="mt-3 text-xl font-medium text-pretty">{q.vi}</p>
            <p lang="ko" aria-live="polite" className="ko mt-4 min-h-12 rounded-xl border-2 border-dashed border-line bg-sheet/70 px-3 py-2 text-2xl">
              {built.length ? (
                built.map((w, i) => (
                  <button
                    key={`${w}-${i}`}
                    type="button"
                    disabled={answered}
                    onClick={() => setBuilt((b) => b.filter((_, j) => j !== i))}
                    className="mr-2 mb-1 rounded-lg bg-accent/10 px-2 py-1 text-accent"
                    aria-label={`Bỏ ${w}`}
                  >
                    {w}
                  </button>
                ))
              ) : (
                <span className="text-base text-ink-soft">Bấm các cụm từ bên dưới theo thứ tự.</span>
              )}
            </p>
          </>
        ) : null}
      </div>

      {q.type === "choice" ? (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {q.options.map((opt) => {
            const isRight = opt === q.right;
            let tone = "border-line bg-sheet hover:border-accent";
            if (answered && isRight) tone = "border-correct bg-correct/15";
            else if (answered && opt === chosen) tone = "border-mistake bg-mistake/15";
            else if (answered) tone = "border-line bg-sheet opacity-50";
            return (
              <li key={opt}>
                <button
                  type="button"
                  disabled={answered}
                  onClick={() => {
                    setChosen(opt);
                    answer(isRight);
                  }}
                  className={`flex min-h-14 w-full items-center rounded-xl border-2 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone}`}
                >
                  <span lang="ko" className="ko text-xl">
                    {opt}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <>
          <ul className="mt-6 flex flex-wrap gap-2">
            {q.pool.map((w, i) => {
              const used = built.includes(w);
              return (
                <li key={`${w}-${i}`}>
                  <button
                    type="button"
                    disabled={answered || used}
                    onClick={() => setBuilt((b) => [...b, w])}
                    className="min-h-12 rounded-xl border-2 border-line bg-sheet px-4 text-xl transition-colors hover:border-accent disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <span lang="ko" className="ko">
                      {w}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {!answered ? (
            <button type="button" disabled={built.length !== q.pool.length} onClick={() => answer(orderIsRight(built, q.words))} className={`${primary} mt-4`}>
              Kiểm tra
            </button>
          ) : null}
        </>
      )}

      {answered ? (
        <div aria-live="polite" className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-6 border-t border-line bg-paper/95 py-3 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
          <p className={`font-semibold ${result ? "text-correct" : "text-mistake"}`}>{result ? "Đúng rồi." : "Chưa đúng."}</p>
          {q.type === "order" ? (
            <p className="mt-1 flex items-center gap-2">
              <span lang="ko" className="ko text-lg">
                {q.right}
              </span>
              <KoSpeakButton text={q.right} />
            </p>
          ) : null}
          {q.explain ? <p className="mt-1 text-pretty">{q.explain}</p> : null}
          {q.type === "order" && result ? <p className="mt-1 text-sm text-ink-soft">Trật tự trước động từ khá linh hoạt, miễn động từ đứng cuối câu.</p> : null}
          <button ref={nextRef} type="button" onClick={nextItem} className={`${primary} mt-3 w-full sm:w-auto`}>
            {index + 1 < items.length ? "Câu tiếp theo" : "Xem kết quả"}
          </button>
        </div>
      ) : null}
    </section>
  );
}
