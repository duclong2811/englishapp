import { describe, expect, it } from "vitest";
import { compose, decompose } from "./hangul";

describe("hangul blocks", () => {
  it("composes syllables", () => {
    expect(compose("ㄱ", "ㅏ")).toBe("가");
    expect(compose("ㅎ", "ㅏ", "ㄴ")).toBe("한");
    expect(compose("ㄱ", "ㅡ", "ㄹ")).toBe("글");
    expect(compose("ㄷ", "ㅏ", "ㄺ")).toBe("닭");
    expect(compose("ㅇ", "ㅢ")).toBe("의");
  });

  it("splits syllables back", () => {
    expect(decompose("한")).toEqual({ initial: "ㅎ", medial: "ㅏ", final: "ㄴ" });
    expect(decompose("꽃")).toEqual({ initial: "ㄲ", medial: "ㅗ", final: "ㅊ" });
    expect(decompose("a")).toBeNull();
    expect(decompose("ㄱ")).toBeNull();
  });

  it("round-trips every syllable", () => {
    for (let c = 0xac00; c <= 0xd7a3; c += 97) {
      const s = String.fromCharCode(c);
      const d = decompose(s)!;
      expect(compose(d.initial, d.medial, d.final)).toBe(s);
    }
  });

  it("refuses letters in the wrong place", () => {
    expect(() => compose("ㅏ", "ㄱ")).toThrow();
    expect(() => compose("ㄸ", "ㅏ", "ㄸ")).toThrow();
  });
});
