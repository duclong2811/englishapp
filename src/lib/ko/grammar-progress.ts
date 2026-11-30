"use client";

import { storageKey } from "@/lib/langs";
import { createScoreStore } from "@/lib/local-scores";

/** Best exercise score (%) per Korean grammar lesson; synced as ko:grammar:a1:v1. */
export const koGrammarScores = createScoreStore(storageKey("ko", "grammar:a1:v1"));
