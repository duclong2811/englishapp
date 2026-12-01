"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { primaryButton } from "@/components/vocab/quiz-runner";
import { foundationScores } from "@/lib/foundation/progress";

const weeks = ["Đọc và phát âm", "Câu đầu tiên", "Hành động hằng ngày", "Kể chuyện"];

export function FoundationOverview({ days, total }: { days: { day: number; title: string }[]; total: number }) {
  const scores = useSyncExternalStore(foundationScores.subscribe, foundationScores.getSnapshot, foundationScores.getServerSnapshot);
  const titles = new Map(days.map(({ day, title }) => [day, title]));
  const numbers = Array.from({ length: total }, (_, i) => i + 1);
  const done = numbers.filter((n) => scores?.[n]).length;
  const today = numbers.find((n) => !scores?.[n]);
  return (
    <div className="space-y-8">
      <header className="oli rounded-2xl border border-line p-5 sm:p-8">
        <div className="max-w-[42rem]">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Bắt đầu từ số 0</h1>
          <p className="mt-3 text-lg text-ink-soft">Tập đọc, phát âm và nói những câu tiếng Anh đầu tiên. Mỗi ngày dành 10–15 phút.</p>
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Link href={today ? `/foundation/${today}` : "/lessons"} className={primaryButton}>
              {today ? "Học hôm nay" : "Bắt đầu A1"}
            </Link>
            <span className="text-ink-soft tabular-nums">Đã xong {done}/{total} ngày</span>
          </div>
        </div>
      </header>
      {weeks.map((title, i) => (
        <section key={title} aria-labelledby={`foundation-week-${i}`}>
          <h2 id={`foundation-week-${i}`} className="mb-3 text-xl font-semibold">{title}</h2>
          <ol className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {numbers.slice(i * 7, i === weeks.length - 1 ? total : (i + 1) * 7).map((n) => (
              <li key={n}>
                <Link href={`/foundation/${n}`} className="block h-full min-h-11 rounded-xl border border-line bg-sheet p-3 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
                  <span className="block font-semibold">Ngày {n}{scores?.[n] ? <span className="ml-2 text-correct" aria-label="Đã xong">✓</span> : null}</span>
                  <span className="mt-1 block text-ink-soft">{titles.get(n) ?? "Sắp có"}</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
