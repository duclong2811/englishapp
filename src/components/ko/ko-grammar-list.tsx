"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { koGrammarScores } from "@/lib/ko/grammar-progress";

type Unit = { id: string; title: string; level?: 1 | 2; lessons: { id: string; title: string; summary: string }[] };

const LEVEL_TITLE = { 1: "Sơ cấp 1 · TOPIK 1", 2: "Sơ cấp 2 · TOPIK 2" } as const;

/** Units and lessons with the best score of each. */
export function KoGrammarList({ units }: { units: Unit[] }) {
  const scores = useSyncExternalStore(koGrammarScores.subscribe, koGrammarScores.getSnapshot, koGrammarScores.getServerSnapshot);
  // Lesson numbers run across units: the first lesson of each unit continues from the last one.
  const starts = units.map((_, i) => units.slice(0, i).reduce((sum, x) => sum + x.lessons.length, 0));
  return (
    <div className="flex flex-col gap-10">
      {units.map((u, ui) => (
        <section key={u.id} aria-labelledby={`unit-${u.id}`}>
          {u.level && u.level !== units[ui - 1]?.level ? (
            <p className="mb-4 border-b border-line pb-2 text-sm font-semibold text-accent">{LEVEL_TITLE[u.level]}</p>
          ) : null}
          <h2 id={`unit-${u.id}`} className="text-lg font-semibold">
            Chương {ui + 1}: {u.title}
          </h2>
          <ol className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {u.lessons.map((l, li) => {
              const n = starts[ui] + li + 1;
              const best = scores?.[l.id]?.best;
              return (
                <li key={l.id}>
                  <Link
                    href={`/ko/grammar/${l.id}`}
                    className="flex h-full flex-col gap-1.5 rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="flex items-baseline justify-between gap-3 text-sm text-ink-soft tabular-nums">
                      <span>Bài {n}</span>
                      {best !== undefined ? <span className={best >= 80 ? "font-semibold text-correct" : ""}>Tốt nhất {best}%</span> : null}
                    </span>
                    <span className="font-semibold text-balance">{l.title}</span>
                    <span className="text-sm text-ink-soft text-pretty">{l.summary}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
