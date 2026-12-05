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

/** The level row of a list page: short pills that follow and change the shared level. */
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
    <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="text-sm text-ink-soft">
        Trình độ <span className="font-semibold text-ink">{LEVEL_LABELS[current]}</span>
      </span>
      <div role="group" aria-label="Chọn cấp độ" className="inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-sheet p-1">
        {LEVELS.map((level) => {
          const enabled = available.includes(level);
          return (
            <button
              key={level}
              type="button"
              disabled={!enabled}
              aria-pressed={level === current}
              title={enabled ? LEVEL_LABELS[level] : "Sắp có"}
              onClick={() => onSelect(level)}
              className={`min-h-10 min-w-11 touch-manipulation rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                level === current ? "bg-accent text-accent-ink" : enabled ? "text-ink hover:bg-accent/10" : "text-ink-soft opacity-50"
              }`}
            >
              <span translate="no">{level}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
