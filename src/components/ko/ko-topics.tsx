"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Illustration } from "@/components/illustration";
import { koSrs } from "@/lib/ko/srs";
import { dueIds, learnedCount } from "@/lib/vocab/srs-store";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-6 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export type KoTopicSummary = { id: string; title: string; description: string; sets: string[][] };

/** Grade overview by topic: the next set to learn, reviews, and every topic with its progress. */
export function KoTopics({ topics }: { topics: KoTopicSummary[] }) {
  const state = useSyncExternalStore(koSrs.subscribe, koSrs.getSnapshot, koSrs.getServerSnapshot);
  const all = topics.flatMap((t) => t.sets.flat());
  const due = state ? dueIds(state, all, new Date()).length : 0;
  const learned = state ? learnedCount(state, all) : 0;

  let next: { topic: KoTopicSummary; set: number } | null = null;
  if (state) {
    outer: for (const topic of topics)
      for (let i = 0; i < topic.sets.length; i++)
        if (learnedCount(state, topic.sets[i]) < topic.sets[i].length) {
          next = { topic, set: i };
          break outer;
        }
  }

  return (
    <>
      <div className="mt-6 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="next-heading" className="oli rounded-2xl border border-line p-6" aria-live="polite">
          <h2 id="next-heading" className="text-sm font-medium text-ink-soft">
            Học tiếp
          </h2>
          {state === null ? (
            <p className="mt-3 text-ink-soft">Đang tải tiến độ…</p>
          ) : next ? (
            <>
              <div className="mt-3 flex items-start gap-3 sm:gap-4">
                <Illustration id={next.topic.id} size={56} />
                <div className="min-w-0">
                  <p className="text-2xl font-semibold tracking-tight text-balance">{next.topic.title}</p>
                  <p className="mt-1 text-ink-soft tabular-nums">
                    Bộ {next.set + 1}/{next.topic.sets.length}, {next.topic.sets[next.set].length} từ
                  </p>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/ko/vocabulary/topic/${next.topic.id}/${next.set + 1}`} className={primary}>
                  Học bộ này
                </Link>
                <Link href={`/ko/vocabulary/topic/${next.topic.id}`} className={secondary}>
                  Xem chủ đề
                </Link>
              </div>
            </>
          ) : (
            <p className="mt-3 text-2xl font-semibold">Bạn đã học hết các chủ đề.</p>
          )}
        </section>
        <section aria-labelledby="review-heading" className="rounded-2xl border border-line bg-sheet p-6">
          <h2 id="review-heading" className="text-sm font-medium text-ink-soft">
            Ôn tập
          </h2>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{state ? `${due} thẻ` : "…"}</p>
          <p className="text-sm text-ink-soft tabular-nums">đến hạn · đã học {learned} từ</p>
          <Link href="/ko/vocabulary/review" className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold transition-colors hover:border-accent hover:text-accent">
            {due ? "Ôn ngay" : "Mở ôn tập"}
          </Link>
        </section>
      </div>

      <section aria-labelledby="topics-heading" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="topics-heading" className="text-lg font-semibold">
            Chủ đề
          </h2>
          <p className="text-sm text-ink-soft tabular-nums">
            {topics.length} chủ đề · {all.length} từ · đã học {learned}
          </p>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
          {topics.map((t) => {
            const ids = t.sets.flat();
            const done = state ? learnedCount(state, ids) : 0;
            const pct = Math.round((done / ids.length) * 100);
            return (
              <li key={t.id}>
                <Link
                  href={`/ko/vocabulary/topic/${t.id}`}
                  title={t.description}
                  className="flex h-full flex-col gap-3 rounded-xl border border-line bg-sheet p-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <span className="flex flex-1 items-center gap-3">
                    <Illustration id={t.id} size={40} />
                    <span className="min-w-0 text-sm font-semibold leading-snug text-balance sm:text-base">{t.title}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs text-ink-soft tabular-nums">
                    <span
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={ids.length}
                      aria-valuenow={done}
                      aria-label={`Đã học ${done}/${ids.length} từ`}
                    >
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                    </span>
                    {done}/{ids.length}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

type SetWord = { id: string; word: string; meaning: string };

/** The sets of one topic, each with its words and progress. */
export function KoTopicSets({ topicId, sets }: { topicId: string; sets: SetWord[][] }) {
  const state = useSyncExternalStore(koSrs.subscribe, koSrs.getSnapshot, koSrs.getServerSnapshot);
  const nextIndex = state ? sets.findIndex((s) => learnedCount(state, s.map((w) => w.id)) < s.length) : -1;

  return (
    <ol className="flex flex-col gap-4">
      {sets.map((words, i) => {
        const done = state ? learnedCount(state, words.map((w) => w.id)) : 0;
        const complete = done === words.length;
        const isNext = i === nextIndex;
        return (
          <li key={i}>
            <section aria-labelledby={`set-${i}`} className={`rounded-2xl border bg-sheet p-5 ${isNext ? "border-accent" : "border-line"}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 id={`set-${i}`} className="text-lg font-semibold">
                    Bộ {i + 1}
                  </h2>
                  <p className="text-sm text-ink-soft tabular-nums">
                    {complete ? `Đã học ${words.length} từ` : done > 0 ? `Đã học ${done}/${words.length} từ` : `${words.length} từ, chưa học`}
                  </p>
                </div>
                <Link
                  href={`/ko/vocabulary/topic/${topicId}/${i + 1}`}
                  className={`inline-flex min-h-11 items-center rounded-full px-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isNext ? "bg-accent text-accent-ink hover:opacity-90" : "border border-line bg-paper hover:border-accent hover:text-accent"
                  }`}
                >
                  {complete ? "Học lại" : "Học bộ này"}
                </Link>
              </div>
              <ul className="mt-4 grid gap-x-6 gap-y-1 sm:grid-cols-2">
                {words.map((w) => (
                  <li key={w.id} className="flex min-w-0 items-baseline gap-2">
                    <span lang="ko" className="ko shrink-0 text-lg">
                      {w.word}
                    </span>
                    <span className="truncate text-sm text-ink-soft">{w.meaning}</span>
                  </li>
                ))}
              </ul>
            </section>
          </li>
        );
      })}
    </ol>
  );
}
