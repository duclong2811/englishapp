"use client";

import { useCallback, useSyncExternalStore } from "react";
import { LEVEL_LABELS, LEVELS, type Level } from "@/lib/levels";
import { readLevel, setLevel, subscribeLevel } from "@/lib/level-store";

function serverLevel() {
  return null;
}

/**
 * The level a list page shows: a ?level= in the address (from a link), else the shared level
 * (src/lib/level-store.ts), else what this page stored before levels were shared, else the fallback.
 * Choosing a level here changes the shared level for the whole app.
 */
export function useLevelSelection(key: string, available: readonly Level[], fallback: Level) {
  const getSnapshot = useCallback(() => {
    const query = new URLSearchParams(window.location.search).get("level")?.toUpperCase();
    const fromUrl = available.find((level) => level === query);
    if (fromUrl) return fromUrl;
    const shared = readLevel();
    if (shared && available.includes(shared)) return shared;
    try {
      const stored = window.localStorage.getItem(key);
      return available.find((level) => level === stored) ?? null;
    } catch {
      return null;
    }
  }, [key, available]);

  const current = useSyncExternalStore(subscribeLevel, getSnapshot, serverLevel) ?? fallback;

  function select(level: Level) {
    if (available.includes(level)) setLevel(level);
  }

  return { current, select };
}

export function LevelPicker({
  current,
  available,
  onSelect,
}: {
  current: Level;
  available: readonly Level[];
  onSelect: (level: Level) => void;
}) {
  return (
    <div role="group" aria-label="Chọn cấp độ" className="mb-5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-sheet p-1 sm:grid-cols-6">
      {LEVELS.map((level) => {
        const enabled = available.includes(level);
        return (
          <button
            key={level}
            type="button"
            disabled={!enabled}
            aria-disabled={!enabled}
            aria-pressed={level === current}
            onClick={() => onSelect(level)}
            className={`flex min-h-12 min-w-11 touch-manipulation flex-col items-center justify-center rounded-lg px-1 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${level === current ? "bg-accent text-accent-ink" : enabled ? "text-ink hover:bg-line/50" : "text-ink-soft"}`}
          >
            <span translate="no">{level}</span>
            <span className="text-xs font-normal">{enabled ? LEVEL_LABELS[level] : "Sắp có"}</span>
          </button>
        );
      })}
    </div>
  );
}
