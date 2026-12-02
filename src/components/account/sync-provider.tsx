"use client";

import { useEffect, useRef } from "react";
import { signedIn, useViewer } from "@/lib/account/viewer";
import { allowNaturalVoice } from "@/lib/speaking/speaker";
import { isSavedOwner } from "@/lib/saved-account";
import { SAVED_KEY } from "@/lib/saved-decks";
import { FOUNDATION_KEY } from "@/lib/foundation/key";
import { HABIT_KEY } from "@/lib/habit/state";
import { mergeValues, SYNC_KEYS } from "@/lib/sync/merge";

const EVERY_MS = 60_000;

function readLocal() {
  const values: Record<string, string> = {};
  for (const key of SYNC_KEYS) {
    try {
      const v = localStorage.getItem(key);
      if (v) values[key] = v;
    } catch {
      // storage blocked
    }
  }
  return values;
}

/** Writes merged progress back and tells the stores on this page to re-read it. */
function writeLocal(values: Record<string, string>, userId: number) {
  for (const [key, remote] of Object.entries(values)) {
    try {
      const saved = key.endsWith(SAVED_KEY);
      if (saved && !isSavedOwner(userId)) continue;
      const value = saved || key === FOUNDATION_KEY || key === HABIT_KEY ? mergeValues(key, localStorage.getItem(key), remote) : remote;
      if (localStorage.getItem(key) === value) continue;
      localStorage.setItem(key, value);
      window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
    } catch {
      // storage blocked
    }
  }
}

/**
 * Keeps this browser's learning progress in the signed-in account: merges on
 * sign-in and page load, sends changes, and refreshes when the page becomes visible.
 */
export function SyncProvider() {
  const viewer = useViewer();
  const userId = signedIn(viewer) ? viewer.user.id : null;
  const last = useRef("");

  useEffect(() => {
    if (viewer) allowNaturalVoice(viewer.kind !== "guest");
  }, [viewer]);

  useEffect(() => {
    if (userId === null) return;
    let stopped = false;
    let syncing = false;
    let pending: { refresh: boolean } | undefined;
    let debounce: number | undefined;
    last.current = "";

    function localBody() {
      const values = readLocal();
      if (userId === null || !isSavedOwner(userId)) {
        for (const key of Object.keys(values)) if (key.endsWith(SAVED_KEY)) delete values[key];
      }
      return JSON.stringify({ values });
    }

    async function sync(opts: { keepalive?: boolean; refresh?: boolean } = {}) {
      if (syncing) {
        pending = { refresh: Boolean(pending?.refresh || opts.refresh) };
        return;
      }
      const body = localBody();
      const changed = body !== last.current;
      if (!changed && !opts.refresh) return;
      // The same endpoint returns remote progress with an empty upload.
      const upload = changed ? body : '{"values":{}}';
      syncing = true;
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: upload,
          // keepalive requests are limited to 64 KB.
          keepalive: opts.keepalive && upload.length < 60_000,
        });
        if (!res.ok || stopped) return;
        const { values: remote } = (await res.json()) as { values: Record<string, string> };
        if (stopped || userId === null) return;
        const editedDuringSync = localBody() !== body;
        writeLocal(remote, userId);
        // Keep concurrent local edits eligible for the next upload.
        last.current = editedDuringSync ? body : localBody();
      } catch {
        // offline: try again later
      } finally {
        syncing = false;
        if (pending && !stopped) {
          const next = pending;
          pending = undefined;
          void sync(next);
        }
      }
    }

    void sync();
    const timer = window.setInterval(() => void sync(), EVERY_MS);
    const onSave = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => void sync(), 350);
    };
    window.addEventListener("saved-decks-change", onSave);
    window.addEventListener("foundation-progress-change", onSave);
    window.addEventListener("habit-change", onSave);
    const onVisibility = () => {
      if (document.visibilityState === "visible") void sync({ refresh: true });
      else void sync({ keepalive: true });
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.clearTimeout(debounce);
      window.removeEventListener("saved-decks-change", onSave);
      window.removeEventListener("foundation-progress-change", onSave);
      window.removeEventListener("habit-change", onSave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [userId]);

  return null;
}
