"use client";

import { useEffect } from "react";
import "../../../public/push-queue.js";
import { signedIn, useViewer } from "@/lib/account/viewer";
import * as srs from "@/lib/vocab/srs-store";

type PushWordQueue = {
  claimRemembered: (userId: number, known: Set<string>) => Promise<{ id: string; at: number }[]>;
};

export function PushQueue() {
  const viewer = useViewer();
  const account = signedIn(viewer) ? viewer.user.id : null;
  useEffect(() => {
    if (account === null || !("indexedDB" in window) || !("serviceWorker" in navigator)) return;
    const queue = (window as Window & { pushWordQueue?: PushWordQueue }).pushWordQueue;
    if (!queue) return;
    let stopped = false;
    let running = false;
    let pending = false;
    async function read() {
      if (account === null || stopped) return;
      if (running) { pending = true; return; }
      const known = new Set(Object.keys(srs.getSnapshot().cards));
      if (!known.size) return;
      running = true;
      try {
        const entries = await queue!.claimRemembered(account, known);
        for (const { id, at } of entries.sort((a, b) => a.at - b.at)) {
          if (stopped) break;
          const card = srs.getSnapshot().cards[id];
          if (!card || (card.last_review && Date.parse(card.last_review) >= at)) continue;
          srs.recordResults([{ id, correct: true }], new Date(at));
        }
      } catch { /* IndexedDB may be unavailable in private sessions. */ }
      finally {
        running = false;
        if (pending && !stopped) { pending = false; void read(); }
      }
    }
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "push-word-remembered") void read();
    };
    const unsubscribe = srs.subscribe(() => void read());
    navigator.serviceWorker.addEventListener("message", onMessage);
    document.addEventListener("visibilitychange", read);
    void read();
    return () => {
      stopped = true;
      unsubscribe();
      navigator.serviceWorker.removeEventListener("message", onMessage);
      document.removeEventListener("visibilitychange", read);
    };
  }, [account]);
  return null;
}
