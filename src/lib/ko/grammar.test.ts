import { describe, expect, it } from "vitest";
import { KO_GRAMMAR_LESSONS } from "@/content/ko/grammar/beginner";
import { expectedParticle, hasFinal, orderIsRight } from "./grammar";
import { HAS_HANGUL } from "./vocab-schema";

describe("Korean grammar helpers", () => {
  it("knows final consonants", () => {
    expect(hasFinal("책")).toBe(true);
    expect(hasFinal("저")).toBe(false);
  });

  it("picks particles by the word before the gap", () => {
    expect(expectedParticle("제 이름___ 마이예요.", ["은", "는"])).toBe("은");
    expect(expectedParticle("저___ 학생이에요.", ["은", "는"])).toBe("는");
    expect(expectedParticle("빵___ 우유", ["와", "과"])).toBe("과");
    expect(expectedParticle("의사___", ["이에요", "예요"])).toBe("예요");
    expect(expectedParticle("학교___ 가요.", ["에", "에서"])).toBeNull();
  });

  it("accepts any order that keeps the predicate last", () => {
    const words = ["저는", "식당에서", "밥을", "먹어요."];
    expect(orderIsRight(words, words)).toBe(true);
    expect(orderIsRight(["식당에서", "저는", "밥을", "먹어요."], words)).toBe(true);
    expect(orderIsRight(["저는", "먹어요.", "식당에서", "밥을"], words)).toBe(false);
    expect(orderIsRight(["저는", "밥을", "먹어요."], words)).toBe(false);
  });
});

describe("Korean beginner grammar lessons", () => {
  it("have unique ids", () => {
    expect(new Set(KO_GRAMMAR_LESSONS.map((l) => l.id)).size).toBe(KO_GRAMMAR_LESSONS.length);
    expect(KO_GRAMMAR_LESSONS.length).toBeGreaterThanOrEqual(32);
  });

  it.each(KO_GRAMMAR_LESSONS.map((l) => [l.id, l] as const))("%s is well formed", (_, lesson) => {
    expect(lesson.sections.length).toBeGreaterThan(0);
    expect(lesson.mistakes.length).toBeGreaterThanOrEqual(3);
    expect(lesson.exercises.length).toBeGreaterThanOrEqual(8);
    for (const s of lesson.sections) {
      expect(s.examples.length, s.heading).toBeGreaterThan(0);
      for (const e of s.examples) {
        expect(e.ko, s.heading).toMatch(HAS_HANGUL);
        expect(e.vi, e.ko).not.toMatch(HAS_HANGUL);
        expect(e.ko, e.ko).toMatch(/[.?!]$/);
        expect((e.ko.match(/\[\[/g) ?? []).length, `${e.ko} marks the grammar point`).toBe((e.ko.match(/\]\]/g) ?? []).length);
      }
      for (const row of s.table?.rows ?? []) expect(row).toHaveLength(s.table!.head.length);
    }
    for (const m of lesson.mistakes) expect(m.wrong).not.toBe(m.right);
    for (const ex of lesson.exercises) {
      if (ex.type === "choice") {
        expect(new Set(ex.options).size, ex.prompt).toBe(ex.options.length);
        expect(ex.answer).toBeLessThan(ex.options.length);
        if (ex.sentence) {
          expect(ex.sentence.split("___").length, ex.sentence).toBe(2);
          // When the options are a particle pair, the answer must match the final consonant before the gap.
          const want = expectedParticle(ex.sentence, ex.options);
          if (want) expect(ex.options[ex.answer], ex.sentence).toBe(want);
        }
      } else {
        expect(ex.words.length, ex.vi).toBeGreaterThanOrEqual(2);
        expect(ex.words.at(-1), ex.vi).toMatch(/[.?!]$/);
        expect(new Set(ex.words).size, ex.vi).toBe(ex.words.length);
        expect(ex.vi).not.toMatch(HAS_HANGUL);
      }
    }
  });

  it("checks at least one particle choice in each particle lesson", () => {
    for (const id of ["topic-eun-neun", "ieyo-yeyo", "itda-eopda", "object-eul-reul", "and-too", "go-and", "jiman"]) {
      const lesson = KO_GRAMMAR_LESSONS.find((l) => l.id === id)!;
      expect(lesson.exercises.some((e) => e.type === "choice" && e.sentence && expectedParticle(e.sentence, e.options)), id).toBe(true);
    }
  });
});
