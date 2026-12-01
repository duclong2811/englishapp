import { describe, expect, it, vi } from "vitest";
import words from "@/content/vocab/words.json";
import { getGrammarLessons } from "@/lib/grammar/lessons";
import { getVocabData } from "@/lib/vocab/data";
import { isSyncKey, mergeValues } from "@/lib/sync/merge";
import { foundationDays, FOUNDATION_LENGTH } from "./days";
import { FOUNDATION_KEY } from "./key";
import { foundationDaySchema } from "./schema";

vi.mock("server-only", () => ({}));

describe("foundation course", () => {
  const wordsById = new Map(words.map((word) => [word.id, word]));
  const wordsByName = new Map(words.map((word) => [word.headword.toLowerCase(), word]));
  const targetDay = Number(process.env.FOUNDATION_EXPECT_DAYS ?? 7);

  it("publishes a contiguous set of days up to the 30-day course length", () => {
    expect(FOUNDATION_LENGTH).toBe(30);
    expect(foundationDays.length).toBeGreaterThanOrEqual(targetDay);
    expect(foundationDays.length).toBeLessThanOrEqual(FOUNDATION_LENGTH);
    expect(foundationDays.map(({ day }) => day)).toEqual(foundationDays.map((_, i) => i + 1));
  });

  it("uses unique A1 study words with Vietnamese glosses, IPA and examples", async () => {
    const { getStudyWord } = await getVocabData();
    const seen = new Set<string>();
    const a1 = new Set((await getGrammarLessons()).filter((lesson) => lesson.level === "A1").map(({ id }) => id));
    for (const { steps } of foundationDays) {
      for (const step of steps) {
        if (step.type === "lesson") expect(a1.has(step.id)).toBe(true);
        if (step.type !== "words") continue;
        for (const id of step.ids) {
          expect(seen.has(id), id).toBe(false);
          seen.add(id);
          expect(wordsById.get(id)?.level, id).toBe("A1");
          const word = getStudyWord(id);
          expect(word?.ipa, id).toBeTruthy();
          expect(word?.meanings[0]?.vi, id).toBeTruthy();
          expect(word?.examples[0]?.vi, id).toBeTruthy();
        }
      }
    }
  });

  it("uses the vocabulary IPA when a pronunciation example is in the catalog", () => {
    for (const { steps } of foundationDays) {
      for (const step of steps) {
        const examples = step.type === "explain" ? step.examples : step.type === "sound" ? step.words : [];
        for (const { en, ipa } of examples) {
          const word = wordsByName.get(en.toLowerCase());
          if (ipa && word?.ipa && en.length > 1) expect(ipa, en).toBe(`/${word.ipa}/`);
        }
      }
    }
  });

  it("rejects invalid step order and out-of-range quiz answers", () => {
    const first = foundationDays[0];
    expect(foundationDaySchema.safeParse({ ...first, steps: first.steps.toReversed() }).success).toBe(false);
    const steps = structuredClone(first.steps);
    const quiz = steps.find((step) => step.type === "quiz")!;
    const choice = quiz.exercises.find((exercise) => exercise.type === "choice")!;
    choice.answer = choice.options.length;
    expect(foundationDaySchema.safeParse({ ...first, steps }).success).toBe(false);
  });

  it("syncs completed days across devices and retains the best result", () => {
    expect(isSyncKey(FOUNDATION_KEY)).toBe(true);
    expect(isSyncKey("ko:foundation:v1")).toBe(false);
    const at = "2026-08-01T00:00:00.000Z";
    const later = "2026-08-02T00:00:00.000Z";
    const local = { 1: { best: 80, at }, 2: { best: 0, at }, 4: { best: 60, at } };
    const remote = { 1: { best: 60, at: later }, 3: { best: 20, at: later }, 4: { best: 60, at: later } };
    const merged = JSON.parse(mergeValues(FOUNDATION_KEY, JSON.stringify(local), JSON.stringify(remote)));
    expect(merged).toEqual({ ...local, 3: remote[3], 4: remote[4] });
  });
});
