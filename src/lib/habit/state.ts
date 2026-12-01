export const HABIT_KEY = "habit:v1";
export const HABIT_GOALS = [10, 20, 30, 50] as const;
export type HabitGoal = typeof HABIT_GOALS[number];
export type Habit = { days: Record<string, { xp: number }>; goal: HabitGoal; at: string };

export function localDate(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, "0")).join("-");
}

function moveDate(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
}

export const emptyHabit: Habit = { days: {}, goal: 20, at: "" };

export function readHabit(raw: string | null | undefined): Habit {
  try {
    const data = JSON.parse(raw ?? "null") as Partial<Habit> | null;
    if (!data || typeof data !== "object") return emptyHabit;
    const days: Habit["days"] = {};
    for (const [date, entry] of Object.entries(data.days ?? {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isSafeInteger(entry?.xp) || entry.xp <= 0) continue;
      const timestamp = Date.parse(`${date}T00:00:00Z`);
      if (Number.isFinite(timestamp) && new Date(timestamp).toISOString().startsWith(date)) days[date] = { xp: entry.xp };
    }
    return {
      days, goal: data.goal && HABIT_GOALS.includes(data.goal) ? data.goal : 20,
      at: typeof data.at === "string" && Number.isFinite(Date.parse(data.at)) ? new Date(data.at).toISOString() : "",
    };
  } catch {
    return emptyHabit;
  }
}

export function mergeHabit(a: Habit, b: Habit): Habit {
  const days = { ...a.days };
  for (const [day, entry] of Object.entries(b.days)) days[day] = { xp: Math.max(days[day]?.xp ?? 0, entry.xp) };
  const { goal, at } = b.at > a.at || (a.at === b.at && b.goal > a.goal) ? b : a;
  return { days: Object.fromEntries(Object.entries(days).sort(([a], [b]) => a.localeCompare(b))), goal, at };
}

export function streak(days: Habit["days"], today: Date) {
  let date = days[localDate(today)] ? today : moveDate(today, -1);
  let count = 0;
  while (days[localDate(date)]?.xp > 0) {
    count++;
    date = moveDate(date, -1);
  }
  return count;
}

export function habitWeek(today: Date) {
  const monday = moveDate(today, -((today.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => localDate(moveDate(monday, i)));
}

/** Partial review and swipe batches only earn points when the threshold is reached. */
export function batchPoints(previous: number, amount: number, size: number) {
  const total = previous + amount;
  return { points: total - total % size, remainder: total % size };
}
