"use client";

import { useSyncExternalStore } from "react";
import { batchPoints, emptyHabit, HABIT_KEY, localDate, readHabit, type Habit, type HabitGoal } from "./state";

const BATCH_KEY = "habit:partial:v1";
type Activity = "words" | "review" | "grammar" | "foundation" | "test" | "speaking" | "swipe";
let snapshot: Habit | null = null;
let partial: { date: string; review?: number; swipe?: number } | undefined;

function getSnapshot() {
  if (snapshot) return snapshot;
  try { return snapshot = readHabit(localStorage.getItem(HABIT_KEY)); }
  catch { return snapshot = emptyHabit; }
}

function subscribe(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === HABIT_KEY || event.key === null) {
      snapshot = null;
      listener();
    }
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener("habit-memory-change", listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("habit-memory-change", listener);
  };
}

export function useHabit() {
  return useSyncExternalStore(subscribe, getSnapshot, () => emptyHabit);
}

let cachedDay: { key: string; date: Date } | undefined;
function currentDay() {
  const date = new Date();
  const key = localDate(date);
  if (cachedDay?.key !== key) cachedDay = { key, date };
  return cachedDay.date;
}

function watchDay(listener: () => void) {
  const timer = window.setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    window.clearInterval(timer);
    document.removeEventListener("visibilitychange", listener);
  };
}

export function useHabitDate() {
  return useSyncExternalStore(watchDay, currentDay, () => null);
}

function readCurrent() {
  try { return readHabit(localStorage.getItem(HABIT_KEY)); }
  catch { return getSnapshot(); }
}

function write(state: Habit) {
  try {
    const value = JSON.stringify(state);
    localStorage.setItem(HABIT_KEY, value);
    window.dispatchEvent(new StorageEvent("storage", { key: HABIT_KEY, newValue: value }));
  } catch {
    snapshot = state;
    window.dispatchEvent(new Event("habit-memory-change"));
  }
  window.dispatchEvent(new Event("habit-change"));
}

export function setHabitGoal(goal: HabitGoal) {
  write({ ...readCurrent(), goal, at: new Date().toISOString() });
}

export function recordActivity(kind: Activity, amount = 10) {
  if (!Number.isSafeInteger(amount) || amount < 1) return;
  const date = localDate(new Date());
  let points = amount;
  if (kind === "review" || kind === "swipe") {
    let stored = partial;
    try { stored = JSON.parse(localStorage.getItem(BATCH_KEY) ?? "null") ?? undefined; } catch { /* memory fallback */ }
    const batch = stored?.date === date ? stored : { date };
    const previous = batch[kind];
    const size = kind === "review" ? 10 : 20;
    const { points: earned, remainder } = batchPoints(
      typeof previous === "number" && Number.isInteger(previous) && previous >= 0 && previous < size ? previous : 0,
      amount, size,
    );
    partial = { ...batch, [kind]: remainder };
    try { localStorage.setItem(BATCH_KEY, JSON.stringify(partial)); } catch { /* memory fallback */ }
    points = earned;
  }
  if (!points) return;
  const state = readCurrent();
  const before = state.days[date]?.xp ?? 0;
  write({ ...state, days: { ...state.days, [date]: { xp: before + points } } });
  if (before < state.goal && before + points >= state.goal) window.dispatchEvent(new Event("habit-goal-reached"));
}
