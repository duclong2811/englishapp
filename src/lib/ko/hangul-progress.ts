"use client";

import { storageKey } from "@/lib/langs";

/** Best practice score per Hangul lesson, as a percentage. Synced with the account. */
export const HANGUL_KEY = storageKey("ko", "hangul:v1");
export type HangulScores = Record<string, { best: number; at: string }>;

const EMPTY: HangulScores = {};
let raw: string | null | undefined;
let parsed: HangulScores = EMPTY;

export function getHangulScores(): HangulScores {
  let now: string | null = null;
  try {
    now = localStorage.getItem(HANGUL_KEY);
  } catch {
    // storage blocked
  }
  if (now !== raw) {
    raw = now;
    try {
      parsed = now ? (JSON.parse(now) as HangulScores) : EMPTY;
    } catch {
      parsed = EMPTY;
    }
  }
  return parsed;
}

export const getServerHangulScores = () => null;

export function subscribeHangul(onChange: () => void) {
  const handler = (e: StorageEvent) => {
    if (e.key === null || e.key === HANGUL_KEY) onChange();
  };
  window.addEventListener("storage", handler);
  return () => window.removeEventListener("storage", handler);
}

/** Keeps the better of the stored and the new score. */
export function saveHangulScore(id: string, percent: number) {
  const scores = { ...getHangulScores() };
  const old = scores[id];
  if (old && old.best >= percent) return;
  scores[id] = { best: percent, at: new Date().toISOString() };
  const value = JSON.stringify(scores);
  try {
    localStorage.setItem(HANGUL_KEY, value);
    window.dispatchEvent(new StorageEvent("storage", { key: HANGUL_KEY, newValue: value }));
  } catch {
    // storage blocked
  }
}
