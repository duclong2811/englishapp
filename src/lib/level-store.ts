"use client";

import { useSyncExternalStore } from "react";
import { LEVELS, type Level } from "@/lib/levels";
import { prefsStore } from "@/lib/today/prefs";

/**
 * The one level the learner studies at, shared by every page (top-bar chip, Bài học, Từ vựng, Ôn tập…).
 * The level chosen on Hôm nay (prefs, synced with the account) wins; before that, "level:v1" on this device.
 */
const KEY = "level:v1";
const EVENT = "level-change";

const isLevel = (v: unknown): v is Level => typeof v === "string" && (LEVELS as readonly string[]).includes(v);

export function readLevel(): Level | null {
  const prefs = prefsStore.getSnapshot();
  if (prefs && isLevel(prefs.level)) return prefs.level;
  try {
    const stored = localStorage.getItem(KEY);
    return isLevel(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function setLevel(level: Level) {
  try {
    localStorage.setItem(KEY, level);
  } catch {
    // storage blocked: prefs (if any) still carry the level for this visit
  }
  const prefs = prefsStore.getSnapshot();
  if (prefs && prefs.level !== level) prefsStore.save({ level, goal: prefs.goal, minutes: prefs.minutes });
  // A ?level= in the address only picks the level on arrival; a new choice replaces it.
  const url = new URL(window.location.href);
  if (url.searchParams.has("level")) {
    url.searchParams.delete("level");
    window.history.replaceState(window.history.state, "", url);
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeLevel(listener: () => void) {
  const unPrefs = prefsStore.subscribe(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) listener();
  };
  window.addEventListener(EVENT, listener);
  window.addEventListener("popstate", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    unPrefs();
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The shared level, or null until the learner has picked one (and always null on the server). */
export function useLevel(): Level | null {
  return useSyncExternalStore(subscribeLevel, readLevel, () => null);
}
