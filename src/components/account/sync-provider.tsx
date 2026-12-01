"use client";

import { useEffect, useRef } from "react";
import { signedIn, useViewer } from "@/lib/account/viewer";
import { allowNaturalVoice } from "@/lib/speaking/speaker";
import { isSavedOwner } from "@/lib/saved-account";
import { SAVED_KEY } from "@/lib/saved-decks";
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
      const value = saved ? mergeValues(key, localStorage.getItem(key), remote) : remote;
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
 * sign-in and page load, then sends changes every minute and when the page is hidden.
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
    let pending = false;
    let debounce: number | undefined;
    last.current = "";

    async function sync(opts: { keepalive?: boolean; poll?: boolean } = {}) {
      const values = readLocal();
      if (userId === null || !isSavedOwner(userId)) {
        for (const key of Object.keys(values)) if (key.endsWith(SAVED_KEY)) delete values[key];
      }
      const body = JSON.stringify({ values });
      if (syncing) {
        pending = true;
        return;
      }
      if (!opts.poll && body === last.current) return;
      syncing = true;
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body,
          // keepalive requests are limited to 64 KB.
          keepalive: opts.keepalive && body.length < 60_000,
        });
        if (!res.ok || stopped) return;
        const { values: remote } = (await res.json()) as { values: Record<string, string> };
        if (!stopped && userId !== null) writeLocal(remote, userId);
        last.current = body;
      } catch {
        // offline: try again later
      } finally {
        syncing = false;
        if (pending && !stopped) {
          pending = false;
          void sync();
        }
      }
    }

    void sync();
    const timer = window.setInterval(() => void sync({ poll: true }), EVERY_MS);
    const onSave = () => {
      window.clearTimeout(debounce);
      debounce = window.setTimeout(() => void sync(), 350);
    };
    window.addEventListener("saved-decks-change", onSave);
    const onHide = () => {
      if (document.visibilityState === "hidden") void sync({ keepalive: true });
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      window.clearTimeout(debounce);
      window.removeEventListener("saved-decks-change", onSave);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [userId]);

  return null;
}
