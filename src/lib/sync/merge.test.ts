import { describe, expect, it } from "vitest";
import { isSyncKey, mergeValues } from "./merge";
import { cardKey, readSaved, type SavedCard } from "@/lib/saved-decks";

describe("progress merge", () => {
  it("keeps the more recently reviewed card and the larger new-word count", () => {
    const a = JSON.stringify({ cards: { x: { reps: 1, last_review: "2026-01-01T00:00:00Z" }, y: { reps: 1 } }, newByDay: { d: 3 } });
    const b = JSON.stringify({ cards: { x: { reps: 2, last_review: "2026-02-01T00:00:00Z" }, z: { reps: 1 } }, newByDay: { d: 5, e: 1 } });
    const m = JSON.parse(mergeValues("vocab:srs:v1", a, b));
    expect(m.cards.x.reps).toBe(2);
    expect(Object.keys(m.cards).sort()).toEqual(["x", "y", "z"]);
    expect(m.newByDay).toEqual({ d: 5, e: 1 });
    expect(JSON.parse(mergeValues("vocab:srs:v1", b, a)).cards.x.reps).toBe(2);
  });

  it("keeps the best score", () => {
    const a = JSON.stringify({ l1: { best: 90, at: "2026-01-01" }, l2: { best: 50, at: "2026-01-01" } });
    const b = JSON.stringify({ l1: { best: 70, at: "2026-03-01" }, l2: { best: 60, at: "2026-02-01" } });
    expect(JSON.parse(mergeValues("grammar:a1:v1", a, b))).toEqual({ l1: { best: 90, at: "2026-01-01" }, l2: { best: 60, at: "2026-02-01" } });
  });

  it("unions seen questions and survives bad data", () => {
    const m = JSON.parse(mergeValues("tests:seen:v1", JSON.stringify({ A1: ["a", "b"] }), JSON.stringify({ A1: ["b", "c"], A2: ["d"] })));
    expect(m).toEqual({ A1: ["a", "b", "c"], A2: ["d"] });
    expect(mergeValues("tests:scores:v1", "not json", null)).toBe("{}");
  });

  it("keeps the settings saved last", () => {
    const old = JSON.stringify({ level: "A1", at: "2026-01-01" });
    const recent = JSON.stringify({ level: "A2", at: "2026-02-01" });
    expect(JSON.parse(mergeValues("prefs:v1", recent, old)).level).toBe("A2");
    expect(JSON.parse(mergeValues("prefs:v1", old, recent)).level).toBe("A2");
  });
});

const first = "2026-12-01T00:00:00.000Z";
const later = "2026-12-01T00:01:00.000Z";
const word = (id: string): SavedCard => ({ kind: "word", id, headword: id, meaning: "nghĩa", ipa: null, note: "", example: null });
const item = (id: string) => ({ [cardKey(word(id))]: { at: first, card: word(id) } });
const deck = (id: string, name: string, items = {}, at = first, deleted = false) => ({ id, name, items, at, deleted });
const state = (...decks: ReturnType<typeof deck>[]) => JSON.stringify({ decks: Object.fromEntries(decks.map((d) => [d.id, d])) });

describe("saved deck synchronization", () => {
  it("combines independent additions across both stores", () => {
    const left = state(deck("default", "Đã lưu", item("tea")), deck("a", "A"));
    const right = state(deck("default", "Đã lưu", item("coffee")), deck("b", "B"));
    for (const key of ["saved:v1", "ko:saved:v1"]) {
      expect(isSyncKey(key)).toBe(true);
      const merged = mergeValues(key, left, right);
      expect(mergeValues(key, right, left)).toBe(merged);
      expect(Object.keys(readSaved(merged).decks)).toEqual(["a", "b", "default"]);
      expect(Object.keys(readSaved(merged).decks.default.items)).toEqual(["word:coffee", "word:tea"]);
    }
  });

  it("keeps a removal and a deck deletion over older versions", () => {
    const left = state(deck("default", "Đã lưu", item("tea")), deck("a", "A", item("tea")));
    const right = state(deck("default", "Đã lưu", { "word:tea": { at: later, removed: true } }), deck("a", "A", {}, later, true));
    const { decks } = readSaved(mergeValues("saved:v1", left, right));
    expect(decks.default.items["word:tea"]).toEqual({ at: later, removed: true });
    expect(decks.a.deleted).toBe(true);
    expect(decks.a.items["word:tea"]).toEqual(item("tea")["word:tea"]);
  });

  it("uses the newer name independently from additions", () => {
    const left = state(deck("a", "First name", item("tea")));
    const right = state(deck("a", "New name", item("coffee"), later));
    const { decks } = readSaved(mergeValues("saved:v1", left, right));
    expect(decks.a.name).toBe("New name");
    expect(Object.keys(decks.a.items)).toEqual(["word:coffee", "word:tea"]);
  });
});
