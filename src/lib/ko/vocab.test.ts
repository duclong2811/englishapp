import { describe, expect, it } from "vitest";
import { checkKoBatch, syllableKey } from "./vocab-check";
import { hanjaReadings, hanVietExtra, KO_SET_SIZE, koBaseById, koBase, koBatches, koSets, koWords } from "./vocab";
import type { KoBatch } from "./vocab-schema";

describe("Korean base list", () => {
  it("has the 2003 learner list with unique ids", () => {
    expect(koBase.length).toBe(5858);
    expect(new Set(koBase.map((e) => e.id)).size).toBe(koBase.length);
    expect(koBaseById.get("감사하다")?.hanja).toBe("感謝-");
    expect(koBaseById.get("개-03")?.note).toBe("동물");
  });

  it("has readings for every Chinese character it uses", () => {
    for (const e of koBase)
      for (const c of [...(e.hanja ?? "")].filter((x) => /[㐀-鿿]/.test(x))) expect(hanjaReadings[c], `${e.id} ${c}`).toBeDefined();
  });
});

describe("Korean vocabulary batches", () => {
  const batches = koBatches();

  it("number batches 1, 2, 3… per grade without gaps", () => {
    for (const g of ["A", "B", "C"]) {
      const nums = batches.filter((b) => b.grade === g).map((b) => b.batch).sort((a, b) => a - b);
      expect(nums).toEqual(nums.map((_, i) => i + 1));
    }
  });

  it("never write the same word twice", () => {
    const ids = batches.flatMap((b) => b.entries.map((e) => e.id));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it.each(batches.map((b) => [`${b.grade}-${b.batch}`, b] as const))("batch %s passes every check", (_, batch) => {
    expect(checkKoBatch(batch, koBaseById, hanjaReadings, hanVietExtra)).toEqual([]);
  });

  it("only lists real extra Hán Việt readings", () => {
    for (const [c, list] of Object.entries(hanVietExtra)) {
      expect(c).toMatch(/^[㐀-鿿]$/);
      expect(list.length).toBeGreaterThan(0);
    }
  });
});

describe("the batch checker", () => {
  const sample = (entry: object): KoBatch => ({ grade: "A", batch: 1, entries: [entry as KoBatch["entries"][number]] });
  const check = (entry: object) => checkKoBatch(sample(entry), koBaseById, hanjaReadings, hanVietExtra);

  it("accepts a good entry", () => {
    expect(
      check({
        id: "감사하다",
        meanings: [{ pos: "adjective", vi: "biết ơn, cảm ơn" }],
        hanViet: "cảm tạ",
        spoken: "감사하다".length ? undefined : undefined,
        examples: [{ ko: "도와주셔서 감사합니다.", vi: "Cảm ơn anh đã giúp đỡ." }],
      }),
    ).toEqual([]);
    expect(check({ id: "가족", meanings: [{ pos: "noun", vi: "gia đình" }], hanViet: "gia tộc", examples: [{ ko: "우리 가족은 네 명이에요.", vi: "Gia đình tôi có bốn người." }] })).toEqual([]);
  });

  it("catches a wrong Hán Việt reading, a missing one and a wrong syllable count", () => {
    expect(check({ id: "가족", meanings: [{ pos: "noun", vi: "gia đình" }], hanViet: "gia đình", examples: [{ ko: "가족이 많아요.", vi: "Nhà đông người." }] }).join()).toMatch(/not a Hán Việt reading/);
    expect(check({ id: "가족", meanings: [{ pos: "noun", vi: "gia đình" }], examples: [{ ko: "가족이 많아요.", vi: "Nhà đông người." }] }).join()).toMatch(/needs hanViet/);
    expect(check({ id: "가족", meanings: [{ pos: "noun", vi: "gia đình" }], hanViet: "gia", examples: [{ ko: "가족이 많아요.", vi: "Nhà đông người." }] }).join()).toMatch(/syllables/);
  });

  it("catches a wrong part of speech, Korean in Vietnamese and an example without the word", () => {
    expect(check({ id: "가게", meanings: [{ pos: "verb", vi: "cửa hàng" }], examples: [{ ko: "가게에 가요.", vi: "Tôi đi cửa hàng." }] }).join()).toMatch(/part of speech/);
    expect(check({ id: "가게", meanings: [{ pos: "noun", vi: "가게" }], examples: [{ ko: "가게에 가요.", vi: "Tôi đi cửa hàng." }] }).join()).toMatch(/contains Korean/);
    expect(check({ id: "가게", meanings: [{ pos: "noun", vi: "cửa hàng" }], examples: [{ ko: "학교에 가요.", vi: "Tôi đi học." }] }).join()).toMatch(/does not seem to use/);
  });

  it("accepts conjugated verbs and checks spoken forms", () => {
    expect(check({ id: "하다", meanings: [{ pos: "verb", vi: "làm" }], examples: [{ ko: "숙제를 해요.", vi: "Tôi làm bài tập." }] })).toEqual([]);
    expect(check({ id: "가게", meanings: [{ pos: "noun", vi: "cửa hàng" }], spoken: "가게", examples: [{ ko: "가게에 가요.", vi: "Tôi đi cửa hàng." }] }).join()).toMatch(/same as the spelling/);
  });

  it("compares Vietnamese syllables regardless of where the tone mark sits", () => {
    expect(syllableKey("hoà")).toBe(syllableKey("hòa"));
    expect(syllableKey("Quốc")).toBe(syllableKey("quốc"));
    expect(syllableKey("học")).not.toBe(syllableKey("hộc"));
  });
});

describe("Korean learning sets", () => {
  it.each(["A", "B", "C"] as const)("split grade %s into sets of ten covering every written word once", (grade) => {
    const sets = koSets(grade);
    const ids = sets.flat().map((w) => w.id);
    expect(ids).toEqual(koWords(grade).map((w) => w.id));
    for (const set of sets.slice(0, -1)) expect(set).toHaveLength(KO_SET_SIZE);
  });
});
