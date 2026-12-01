import { describe, expect, it } from "vitest";
import { koTopics, splitKoSets } from "./topics";
import { koBase, koWords } from "./vocab";

describe("Korean vocabulary topics", () => {
  it("splits topics into sets of about ten", () => {
    expect(splitKoSets(Array.from({ length: 47 }, (_, i) => String(i))).map((s) => s.length)).toEqual([9, 9, 10, 9, 10]);
    expect(splitKoSets(["a", "b"]).map((s) => s.length)).toEqual([2]);
  });

  const topics = koTopics("A");
  it.runIf(topics.length > 0)("place every grade A word in exactly one topic", () => {
    const gradeA = new Set(koBase.filter((e) => e.grade === "A").map((e) => e.id));
    const written = new Set(koWords("A").map((w) => w.id));
    const seen = new Map<string, string>();
    for (const t of topics) {
      expect(t.id, t.id).toMatch(/^ko-a-/);
      for (const id of t.words) {
        expect(gradeA.has(id), `${t.id}: "${id}" is not a grade A id in base.json`).toBe(true);
        expect(written.has(id), `${t.id}: "${id}" has no Vietnamese entry yet`).toBe(true);
        expect(seen.get(id), `"${id}" is in ${seen.get(id)} and ${t.id}`).toBeUndefined();
        seen.set(id, t.id);
      }
    }
    const missing = [...gradeA].filter((id) => !seen.has(id));
    expect(missing, `${missing.length} words have no topic: ${missing.slice(0, 20).join(", ")}`).toEqual([]);
  });

  it.runIf(topics.length > 0)("have unique ids and titles, short descriptions and 8–40 words", () => {
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    expect(new Set(topics.map((t) => t.title)).size).toBe(topics.length);
    for (const t of topics) {
      expect(t.words.length, t.id).toBeGreaterThanOrEqual(8);
      expect(t.words.length, t.id).toBeLessThanOrEqual(40);
      expect(t.description.length, t.id).toBeLessThanOrEqual(90);
      expect(t.title.length, t.id).toBeLessThanOrEqual(40);
    }
  });
});

describe("Korean topic illustrations", () => {
  it("has a picture for every topic, and the file exists", async () => {
    const { ILLUSTRATIONS } = await import("@/content/illustrations");
    const { existsSync } = await import("node:fs");
    for (const t of koTopics("A")) {
      const name = ILLUSTRATIONS[t.id];
      expect(name, t.id).toBeTruthy();
      expect(existsSync(`public/illustrations/${name}.svg`), t.id).toBe(true);
    }
  });
});
