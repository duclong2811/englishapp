import { describe, expect, it } from "vitest";
import { HANGUL_LESSONS } from "@/content/ko/hangul";
import { compose, decompose } from "./hangul";
import { buildHangulQuiz, FINAL_SOUND, questionPool } from "./hangul-quiz";

describe("Hangul lessons", () => {
  it("have unique ids", () => {
    expect(new Set(HANGUL_LESSONS.map((l) => l.id)).size).toBe(HANGUL_LESSONS.length);
  });

  it.each(HANGUL_LESSONS.map((l) => [l.id, l] as const))("%s is consistent", (_, lesson) => {
    for (const letter of lesson.letters ?? []) {
      const d = decompose(letter.say);
      expect(d, letter.char).not.toBeNull();
      // The spoken syllable contains the letter: ㅇ + vowel, or consonant + ㅏ.
      expect([d!.initial, d!.medial], letter.char).toContain(letter.char);
    }
    expect(new Set((lesson.letters ?? []).map((l) => l.char)).size).toBe(lesson.letters?.length ?? 0);
    for (const row of lesson.table?.rows ?? []) expect(row).toHaveLength(lesson.table!.head.length);
    for (const w of lesson.words) {
      for (const ch of w.ko) expect(decompose(ch), w.ko).not.toBeNull();
      if (w.spoken) expect(w.spoken, w.ko).not.toBe(w.ko);
    }
    for (const rule of lesson.rules ?? []) {
      for (const e of rule.examples) {
        expect(e.wrong, e.ko).not.toContain(e.spoken);
        expect(new Set(e.wrong).size).toBe(e.wrong.length);
        expect(e.ko.length, e.ko).toBe(e.spoken.length);
      }
    }
  });

  it("covers all 24 basic letters and the 16 others", () => {
    const chars = HANGUL_LESSONS.flatMap((l) => l.letters ?? []).map((l) => l.char);
    expect(chars).toHaveLength(40);
  });

  it("reads every written final with one of the seven sounds", () => {
    for (const w of HANGUL_LESSONS.find((l) => l.id === "finals")!.words) {
      const final = decompose(w.ko.at(-1)!)!.final;
      expect(FINAL_SOUND[final], w.ko).toBeDefined();
    }
    expect(compose("ㄷ", "ㅏ", "ㄺ")).toBe("닭");
  });
});

describe("Hangul practice", () => {
  it.each(HANGUL_LESSONS.map((l) => [l.id, l] as const))("%s builds valid sessions", (_, lesson) => {
    for (const canListen of [true, false]) {
      expect(questionPool(lesson, canListen).length, "enough questions").toBeGreaterThanOrEqual(10);
      for (let run = 0; run < 30; run++) {
        const quiz = buildHangulQuiz(lesson, canListen);
        expect(quiz).toHaveLength(10);
        for (const q of quiz) {
          expect(q.options.length, q.prompt).toBeGreaterThanOrEqual(3);
          expect(new Set(q.options).size, `${q.prompt} ${q.options}`).toBe(q.options.length);
          expect(q.answer).toBeGreaterThanOrEqual(0);
          if (!canListen) expect(q.listen).toBeUndefined();
        }
      }
    }
  });
});
