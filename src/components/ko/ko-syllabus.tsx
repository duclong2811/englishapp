"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Illustration } from "@/components/illustration";
import { koGrammarScores } from "@/lib/ko/grammar-progress";

type Item = { id: string; title: string; summary: string; number: number };
type Unit = { id: string; title: string; level: 1 | 2; items: Item[] };

const PASS = 80;
const LEVELS = [
  { level: 1, title: "Sơ cấp 1", note: "TOPIK 1" },
  { level: 2, title: "Sơ cấp 2", note: "TOPIK 2" },
] as const;
const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const tile =
  "flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-sheet px-4 py-3 font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Korean grammar syllabus, laid out like the English lessons page. */
export function KoSyllabus({ units }: { units: Unit[] }) {
  const scores = useSyncExternalStore(koGrammarScores.subscribe, koGrammarScores.getSnapshot, koGrammarScores.getServerSnapshot);
  const passed = (id: string) => (scores?.[id]?.best ?? 0) >= PASS;
  const all = units.flatMap((u) => u.items.map((i) => ({ ...i, unit: u })));
  const firstOpen = all.find((i) => !passed(i.id));
  const [picked, setPicked] = useState<1 | 2 | null>(null);
  const level = picked ?? firstOpen?.unit.level ?? 1;
  const levelUnits = units.filter((u) => u.level === level);
  const items = all.filter((i) => i.unit.level === level);
  const next = items.find((i) => !passed(i.id));
  const done = items.filter((i) => passed(i.id)).length;

  return (
    <div>
      <div role="group" aria-label="Cấp độ" className="mb-6 inline-flex max-w-full gap-1 rounded-2xl border border-line bg-sheet p-1">
        {LEVELS.map((l) => (
          <button
            key={l.level}
            type="button"
            aria-pressed={l.level === level}
            onClick={() => setPicked(l.level)}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-5 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
              l.level === level ? "bg-accent text-accent-ink" : "hover:bg-line/50"
            }`}
          >
            <span className="text-sm font-semibold">{l.title}</span>
            <span className="text-xs opacity-80">{l.note}</span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="ko-next" className="oli rounded-2xl border border-line p-6 sm:p-7">
          <h2 id="ko-next" className="text-sm font-medium text-ink-soft">
            Học tiếp
          </h2>
          {next ? (
            <>
              <div className="mt-3 flex items-start gap-3 sm:gap-4">
                <Illustration id={`ko-${next.id}`} size={56} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-accent">
                    Bài {next.number} · {next.unit.title}
                  </p>
                  <p lang="ko" className="mt-1 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                    {next.title}
                  </p>
                  <p className="mt-2 text-ink-soft text-pretty">{next.summary}</p>
                </div>
              </div>
              <Link href={`/ko/grammar/${next.id}`} className={`mt-5 ${primary}`}>
                {scores?.[next.id] ? "Học lại bài này" : "Học bài này"}
              </Link>
            </>
          ) : (
            <p className="mt-3 text-2xl font-semibold">Bạn đã xong ngữ pháp {LEVELS[level - 1].title.toLowerCase()}.</p>
          )}
        </section>

        <div className="flex flex-col gap-3">
          <div className="rounded-xl border border-line bg-sheet px-4 py-3">
            <p className="flex items-baseline justify-between text-sm">
              <span className="font-semibold">Tiến độ</span>
              <span className="text-ink-soft tabular-nums">
                {done}/{items.length} bài
              </span>
            </p>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={0} aria-valuemax={items.length} aria-valuenow={done}>
              <span className="block h-full rounded-full bg-accent" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
            </span>
          </div>
          <Link href="/ko/hangul" className={tile}>
            <span>Bảng chữ Hangul</span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </Link>
          <Link href="/ko/vocabulary/a" className={tile}>
            <span>Từ vựng sơ cấp</span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </Link>
          <Link href="/ko/vocabulary/review" className={tile}>
            <span>Ôn tập từ vựng</span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </Link>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Các chương</h2>
      <ol className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {levelUnits.map((unit) => {
          const unitDone = unit.items.filter((i) => passed(i.id)).length;
          const unitNumber = units.indexOf(unit) + 1;
          return (
            <li key={unit.id} className="flex flex-col rounded-2xl border border-line bg-sheet">
              <header className="flex items-center gap-3 border-b border-line px-4 py-3">
                <Illustration id={`ko-unit-${unit.id}`} size={40} />
                <h3 className="min-w-0 flex-1 font-semibold text-balance">
                  <span className="text-ink-soft">Chương {unitNumber} · </span>
                  {unit.title}
                </h3>
                <span className={`shrink-0 text-sm tabular-nums ${unitDone === unit.items.length ? "text-correct" : "text-ink-soft"}`}>
                  {unitDone === unit.items.length ? <span aria-hidden="true">✓ </span> : null}
                  {unitDone}/{unit.items.length}
                </span>
              </header>
              <ul className="flex-1 py-1">
                {unit.items.map((item) => {
                  const best = scores?.[item.id]?.best;
                  const ok = passed(item.id);
                  return (
                    <li key={item.id}>
                      <Link
                        href={`/ko/grammar/${item.id}`}
                        className="flex min-h-12 items-center gap-3 px-4 py-2 transition-colors hover:bg-line/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                      >
                        <Illustration id={`ko-${item.id}`} size={28} />
                        <span className="min-w-0 flex-1 text-pretty">
                          <span className="mr-1.5 text-sm text-ink-soft tabular-nums">{item.number}.</span>
                          {item.title}
                        </span>
                        <span className={`shrink-0 text-sm tabular-nums ${ok ? "text-correct" : "text-ink-soft"}`}>
                          {best === undefined ? "" : ok ? `✓ ${best}%` : `${best}%`}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
