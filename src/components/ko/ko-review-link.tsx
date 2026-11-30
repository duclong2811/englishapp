"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { koSrs } from "@/lib/ko/srs";
import { dueIds, learnedCount } from "@/lib/vocab/srs-store";

/** Due-card count with a link to the review screen. */
export function KoReviewLink({ ids }: { ids: string[] }) {
  const state = useSyncExternalStore(koSrs.subscribe, koSrs.getSnapshot, koSrs.getServerSnapshot);
  const due = state ? dueIds(state, ids, new Date()).length : 0;
  const learned = state ? learnedCount(state, ids) : 0;
  return (
    <Link
      href="/ko/vocabulary/review"
      className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-sheet px-4 py-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span>
        <span className="font-semibold">Ôn tập</span>
        <span className="ml-2 text-sm text-ink-soft tabular-nums">{state ? `${due} thẻ đến hạn · đã học ${learned} từ` : "…"}</span>
      </span>
      <span aria-hidden="true" className="text-accent">
        →
      </span>
    </Link>
  );
}
