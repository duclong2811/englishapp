"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { getHangulScores, getServerHangulScores, subscribeHangul } from "@/lib/ko/hangul-progress";

type Item = { id: string; title: string; summary: string; preview: string };

/** Lesson cards with the best practice score of each. */
export function HangulOverview({ lessons }: { lessons: Item[] }) {
  const scores = useSyncExternalStore(subscribeHangul, getHangulScores, getServerHangulScores);
  const next = scores ? lessons.find((l) => (scores[l.id]?.best ?? 0) < 80) : lessons[0];
  const doneCount = scores ? lessons.filter((l) => (scores[l.id]?.best ?? 0) >= 80).length : 0;

  return (
    <>
      <section aria-labelledby="next-heading" className="oli rounded-2xl border border-line p-6 sm:p-7">
        <h2 id="next-heading" className="text-sm font-medium text-ink-soft">
          {scores === null ? "Đang tải…" : `Đã xong ${doneCount}/${lessons.length} bài`}
        </h2>
        {next ? (
          <>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              Bài {lessons.indexOf(next) + 1}: {next.title}
            </p>
            <p className="mt-2 text-ink-soft text-pretty">{next.summary}</p>
            <Link
              href={`/ko/hangul/${next.id}`}
              className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {scores && Object.keys(scores).length ? "Học tiếp" : "Bắt đầu"}
            </Link>
          </>
        ) : (
          <p className="mt-3 text-2xl font-semibold">Bạn đã học xong bảng chữ Hangul.</p>
        )}
      </section>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {lessons.map((l, i) => {
          const best = scores?.[l.id]?.best;
          return (
            <li key={l.id}>
              <Link
                href={`/ko/hangul/${l.id}`}
                className="flex h-full flex-col gap-2 rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="flex items-baseline justify-between gap-3 text-sm text-ink-soft tabular-nums">
                  <span>Bài {i + 1}</span>
                  {best !== undefined ? (
                    <span className={best >= 80 ? "font-semibold text-correct" : ""}>Tốt nhất {best}%</span>
                  ) : null}
                </span>
                <span className="font-semibold">{l.title}</span>
                <span lang="ko" className="ko truncate text-2xl tracking-wide" aria-hidden="true">
                  {l.preview}
                </span>
                <span className="text-sm text-ink-soft text-pretty">{l.summary}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
