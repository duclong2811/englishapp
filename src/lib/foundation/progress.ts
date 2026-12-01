"use client";

import { createScoreStore } from "@/lib/local-scores";
import { FOUNDATION_KEY } from "./key";

export const foundationScores = createScoreStore(FOUNDATION_KEY);

export function completeFoundationDay(day: number, score: number) {
  foundationScores.save(String(day), score);
  window.dispatchEvent(new Event("foundation-progress-change"));
}
