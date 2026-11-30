"use client";

import { storageKey } from "@/lib/langs";
import { createSrsStore } from "@/lib/vocab/srs-store";

/** Korean vocabulary review schedule (FSRS), synced as ko:vocab:srs:v1. */
export const koSrs = createSrsStore(storageKey("ko", "vocab:srs:v1"));
