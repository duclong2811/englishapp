import { describe, expect, it } from "vitest";
import { appName, langFromPath, LANGS, storageKey } from "./langs";
import { isSyncKey, mergeValues, SYNC_KEYS } from "./sync/merge";

describe("languages", () => {
  it("finds the language from the path, English by default", () => {
    expect(langFromPath("/")).toBe("en");
    expect(langFromPath("/vocabulary/pictures")).toBe("en");
    expect(langFromPath("/ko")).toBe("ko");
    expect(langFromPath("/ko/hangul")).toBe("ko");
    expect(langFromPath("/korean")).toBe("en");
    expect(langFromPath("/en/vocabulary")).toBe("en");
  });

  it("keeps English storage keys and prefixes the others", () => {
    expect(storageKey("en", "vocab:srs:v1")).toBe("vocab:srs:v1");
    expect(storageKey("ko", "vocab:srs:v1")).toBe("ko:vocab:srs:v1");
  });

  it("names the app per language", () => {
    expect(appName("en")).toBe("Vở tiếng Anh");
    expect(appName("ko")).toBe("Vở tiếng Hàn");
  });

  it("has six levels per language", () => {
    for (const l of Object.values(LANGS)) expect(l.levels).toHaveLength(6);
  });
});

describe("progress sync across languages", () => {
  it("syncs English keys unchanged and Korean keys separately, with prefs shared", () => {
    expect(isSyncKey("vocab:srs:v1")).toBe(true);
    expect(isSyncKey("ko:vocab:srs:v1")).toBe(true);
    expect(isSyncKey("prefs:v1")).toBe(true);
    expect(isSyncKey("ko:prefs:v1")).toBe(false);
    expect(new Set(SYNC_KEYS).size).toBe(SYNC_KEYS.length);
  });

  it("merges a prefixed key with the rule of its base key", () => {
    const a = JSON.stringify({ cards: { x: { last_review: "2026-01-01T00:00:00Z", reps: 1 } }, newByDay: {} });
    const b = JSON.stringify({ cards: { x: { last_review: "2026-02-01T00:00:00Z", reps: 2 }, y: { reps: 1 } }, newByDay: {} });
    const merged = JSON.parse(mergeValues("ko:vocab:srs:v1", a, b));
    expect(merged.cards.x.reps).toBe(2);
    expect(merged.cards.y).toBeTruthy();
  });
});
