import { describe, expect, it } from "vitest";
import { expectedParticle, hasFinal, orderIsRight } from "./grammar";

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
