"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { koSrs } from "@/lib/ko/srs";
import { dueIds, learnedCount } from "@/lib/vocab/srs-store";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Next set to learn, due reviews, and every set of a grade with its progress. */
export function KoSets({ grade, sets }: { grade: string; sets: { first: string; last: string; ids: string[] }[] }) {
  const state = useSyncExternalStore(koSrs.subscribe, koSrs.getSnapshot, koSrs.getServerSnapshot);
  const all = sets.flatMap((s) => s.ids);
  const next = state ? sets.findIndex((s) => learnedCount(state, s.ids) < s.ids.length) : 0;
  const due = state ? dueIds(state, all, new Date()).length : 0;
  const learned = state ? learnedCount(state, all) : 0;

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section className="oli rounded-2xl border border-line p-6" aria-live="polite">
          <h2 className="text-sm font-medium text-ink-soft">Học tiếp</h2>
          {next >= 0 ? (
            <>
              <p className="mt-2 text-2xl font-semibold tabular-nums">Bộ {next + 1}/{sets.length}</p>
              <p lang="ko" className="ko mt-1 text-lg text-ink-soft">
                {sets[next].first} … {sets[next].last}
              </p>
              <Link href={`/ko/vocabulary/${grade}/${next + 1}`} className={`${primary} mt-4`}>
                Học bộ này
              </Link>
            </>
          ) : (
            <p className="mt-2 text-xl font-semibold">Bạn đã học hết các bộ hiện có.</p>
          )}
        </section>
        <section className="rounded-2xl border border-line bg-sheet p-6">
          <h2 className="text-sm font-medium text-ink-soft">Ôn tập</h2>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{state ? `${due} thẻ` : "…"}</p>
          <p className="text-sm text-ink-soft tabular-nums">đến hạn · đã học {learned} từ</p>
          <Link href="/ko/vocabulary/review" className="mt-4 inline-flex min-h-11 items-center rounded-full border border-line px-5 font-semibold transition-colors hover:border-accent hover:text-accent">
            {due ? "Ôn ngay" : "Mở ôn tập"}
          </Link>
        </section>
      </div>

      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {sets.map((s, i) => {
          const done = state ? learnedCount(state, s.ids) : 0;
          return (
            <li key={s.first}>
              <Link
                href={`/ko/vocabulary/${grade}/${i + 1}`}
                className="flex h-full flex-col gap-1 rounded-xl border border-line bg-sheet p-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="text-sm font-semibold tabular-nums">Bộ {i + 1}</span>
                <span lang="ko" className="ko truncate text-ink-soft">
                  {s.first} …
                </span>
                <span className={`text-xs tabular-nums ${done === s.ids.length ? "font-semibold text-correct" : "text-ink-soft"}`}>
                  {done}/{s.ids.length}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
