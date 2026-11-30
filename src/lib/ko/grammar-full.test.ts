import { describe, expect, it } from "vitest";
import { KO_GRAMMAR_LESSONS as KO_FULL_LESSONS, KO_GRAMMAR_UNITS } from "@/content/ko/grammar";
import { grammarLessonSchema } from "@/lib/grammar/schema";
import { koIsRight } from "./check";
import { expectedParticle } from "./grammar";
import { HAS_HANGUL } from "./vocab-schema";

const words = (s: string) => s.replace(/\[\[|\]\]/g, "").split(/\s+/).filter(Boolean).length;

describe("Korean answer checking", () => {
  it("ignores spacing and punctuation", () => {
    expect(koIsRight("저는학생입니다", ["저는 학생입니다."])).toBe(true);
    expect(koIsRight("저는 학생 입니다", ["저는 학생입니다."])).toBe(true);
    expect(koIsRight("저는 학생입니까", ["저는 학생입니다."])).toBe(false);
    expect(koIsRight("", ["은"])).toBe(false);
  });
});

describe("Korean lessons in the full format", () => {
  it("has 32 lessons with unique ids and the right level", () => {
    expect(KO_FULL_LESSONS.length).toBeGreaterThanOrEqual(32);
    expect(new Set(KO_FULL_LESSONS.map((l) => l.id)).size).toBe(KO_FULL_LESSONS.length);
    for (const u of KO_GRAMMAR_UNITS) for (const l of u.lessons) expect(l.level, l.id).toBe(u.level === 1 ? "A1" : "A2");
  });

  it.each(KO_FULL_LESSONS.map((l) => [l.id, l] as const))("%s follows the lesson format", (_, l) => {
    expect(() => grammarLessonSchema.parse(l)).not.toThrow();
    expect(l.dialogue.length).toBeGreaterThanOrEqual(4);
    expect(l.dialogue.filter((d) => d.en.includes("[[")).length).toBeGreaterThanOrEqual(Math.ceil(l.dialogue.length / 2));
    for (const d of l.dialogue) {
      expect(d.en, d.en).toMatch(HAS_HANGUL);
      expect(d.vi, d.vi).not.toMatch(HAS_HANGUL);
      expect(words(d.en), d.en).toBeLessThanOrEqual(16);
    }
    const parts = new Set(l.sections.map((s) => s.part));
    expect(parts.size).toBeGreaterThanOrEqual(2);
    for (const s of l.sections) {
      expect(s.rule, s.heading).toBeTruthy();
      expect(s.examples.length, s.heading).toBeGreaterThanOrEqual(2);
      for (const e of s.examples) {
        expect(e.why, e.en).toBeTruthy();
        expect(e.vi, e.en).not.toMatch(HAS_HANGUL);
      }
      if (s.check) {
        expect(s.check.answer).toBeLessThan(s.check.options.length);
        const want = s.check.prompt.includes("___") ? expectedParticle(s.check.prompt, s.check.options) : null;
        if (want) expect(s.check.options[s.check.answer], s.check.prompt).toBe(want);
      }
    }
    expect(l.mistakes.length).toBeGreaterThanOrEqual(3);
    const count = (t: string) => l.exercises.filter((e) => e.type === t).length;
    expect(l.exercises.length).toBeGreaterThanOrEqual(10);
    expect(count("choice"), "choice").toBeGreaterThanOrEqual(4);
    expect(count("fill"), "fill").toBeGreaterThanOrEqual(2);
    expect(count("order"), "order").toBeGreaterThanOrEqual(2);
    expect(count("fix"), "fix").toBeGreaterThanOrEqual(1);
    expect(count("translate"), "translate").toBeGreaterThanOrEqual(1);
    // The right answer must not always be the first option.
    const firsts = l.exercises.filter((e) => e.type === "choice").map((e) => (e.type === "choice" ? e.answer : 0));
    expect(new Set(firsts).size, "answer positions").toBeGreaterThan(1);
    for (const ex of l.exercises) {
      if (ex.type === "choice") {
        expect(new Set(ex.options).size, ex.prompt).toBe(ex.options.length);
        const want = ex.prompt.includes("___") ? expectedParticle(ex.prompt, ex.options) : null;
        if (want) expect(ex.options[ex.answer], ex.prompt).toBe(want);
      }
      if (ex.type === "fill") {
        expect(ex.prompt.split("___").length, ex.prompt).toBe(2);
        const want = expectedParticle(ex.prompt, ex.answers.length === 1 ? pairFor(ex.answers[0]) : []);
        if (want) expect(ex.answers[0], ex.prompt).toBe(want);
      }
      if (ex.type === "order") {
        expect(ex.words.length, ex.vi).toBeGreaterThanOrEqual(3);
        expect(ex.words.at(-1), ex.vi).toMatch(/[.?!]$/);
      }
      if (ex.type === "fix") expect(koIsRight(ex.sentence, ex.answers), ex.sentence).toBe(false);
    }
  });
});

/** The particle pair an answer belongs to, so fill gaps get the same final-consonant check. */
function pairFor(answer: string): string[] {
  const pairs = [["은", "는"], ["이", "가"], ["을", "를"], ["과", "와"], ["이에요", "예요"], ["이었어요", "였어요"], ["이고", "고"], ["이지만", "지만"]];
  return pairs.find((p) => p.includes(answer)) ?? [];
}

describe("Korean grammar illustrations", () => {
  it("has a picture for every unit and lesson, and the file exists", async () => {
    const { ILLUSTRATIONS } = await import("@/content/illustrations");
    const { existsSync } = await import("node:fs");
    for (const u of KO_GRAMMAR_UNITS) {
      for (const key of [`ko-unit-${u.id}`, ...u.lessons.map((l) => `ko-${l.id}`)]) {
        const name = ILLUSTRATIONS[key];
        expect(name, key).toBeTruthy();
        expect(existsSync(`public/illustrations/${name}.svg`), key).toBe(true);
      }
    }
  });
});
