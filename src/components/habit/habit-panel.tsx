"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { setHabitGoal, useHabit, useHabitDate } from "@/lib/habit/activity";
import { HABIT_GOALS, habitWeek, localDate, streak, type HabitGoal } from "@/lib/habit/state";

const weekdays = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function HabitPanel() {
  const state = useHabit();
  const date = useHabitDate();
  const key = date ? localDate(date) : "";
  const points = state.days[key]?.xp ?? 0;
  const days = date ? streak(state.days, date) : 0;
  const week = date ? habitWeek(date) : [];
  const progress = Math.min(100, points / state.goal * 100);
  return (
    <section id="muc-tieu" aria-labelledby="habit-title" className="mb-6 scroll-mt-24 rounded-2xl border border-line bg-sheet p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-full"
            role="progressbar" aria-label="Điểm hôm nay" aria-valuenow={Math.min(points, state.goal)} aria-valuemin={0} aria-valuemax={state.goal}
            aria-valuetext={`${points} trên ${state.goal} điểm`}
            style={{ background: `conic-gradient(var(--accent) ${progress}%, var(--line) 0)` }}>
            <span aria-hidden="true" className="grid size-[3.25rem] place-items-center rounded-full bg-sheet text-sm font-semibold tabular-nums">{points}/{state.goal}</span>
          </div>
          <div>
            <h2 id="habit-title" className="font-semibold">Mục tiêu hôm nay</h2>
            <p className="mt-1 text-sm text-ink-soft"><span aria-hidden="true">🔥 </span>{days} ngày liên tiếp</p>
          </div>
        </div>
        {week.length > 0 && (
          <ol className="grid grid-cols-7 gap-1" aria-label="Các ngày đã học trong tuần này">
            {week.map((day, i) => (
              <li key={day} aria-current={day === key ? "date" : undefined}
                className={`flex size-9 flex-col items-center justify-center rounded-lg border text-xs ${state.days[day] ? "border-transparent bg-accent/10 font-semibold text-accent" : day === key ? "border-accent" : "border-line text-ink-soft"}`}>
                <span>{weekdays[i]}</span>
                <span className="sr-only">{state.days[day] ? " đã học" : day > key ? " chưa tới" : " chưa học"}</span>
                <span aria-hidden="true">{state.days[day] ? "✓" : "·"}</span>
              </li>
            ))}
          </ol>
        )}
        <label className="flex items-center gap-2 sm:ml-auto">
          <span className="text-sm text-ink-soft">Điểm mỗi ngày</span>
          <select name="habit-goal" value={state.goal} onChange={(e) => setHabitGoal(Number(e.target.value) as HabitGoal)}
            className="min-h-11 rounded-lg border border-line bg-sheet px-2 focus-visible:outline-2 focus-visible:outline-accent">
            {HABIT_GOALS.map((goal) => <option key={goal} value={goal}>{goal}</option>)}
          </select>
        </label>
      </div>
    </section>
  );
}

export function HabitChip() {
  const { days } = useHabit();
  const date = useHabitDate();
  const count = date ? streak(days, date) : 0;
  return (
    <Link href="/#muc-tieu" aria-label={`Chuỗi ${count} ngày học`} className={`inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full px-2 text-sm font-semibold tabular-nums hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent ${count === 0 ? "text-ink-soft" : ""}`}>
      <span aria-hidden="true" className={count === 0 ? "opacity-50" : undefined}>🔥</span>{count}
    </Link>
  );
}

export function HabitCelebration() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let timeout: number | undefined;
    function celebrate() {
      setShow(true);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setShow(false), 3500);
    }
    window.addEventListener("habit-goal-reached", celebrate);
    return () => {
      window.removeEventListener("habit-goal-reached", celebrate);
      window.clearTimeout(timeout);
    };
  }, []);
  return (
    <div role="status" className="pointer-events-none fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-50 flex justify-center lg:bottom-6">
      {show && <p className="rounded-xl border border-correct bg-sheet px-4 py-3 font-semibold text-correct shadow-sm">Bạn đã đạt mục tiêu hôm nay!</p>}
    </div>
  );
}
