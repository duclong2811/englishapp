import { describe, expect, it } from "vitest";
import { searchSite, type SiteIndex } from "./site";

const index: SiteIndex = {
  words: [
    ["apple", "apple", "A1", "quả táo"],
    ["application", "application", "B1", "đơn xin; ứng dụng"],
    ["thank", "thank", "A1", "cảm ơn"],
  ],
  lessons: [["present-simple", "Thì hiện tại đơn", "A1", "Dùng hiện tại đơn cho thói quen"]],
  guides: [["fewer-vs-less", "Fewer hay less khi nói «ít hơn»?", "words", "Tiếng Việt chỉ có một chữ ít"]],
};
const phrases = [{ id: "cam-on", vi: "Cảm ơn", en: "Thank you", topic: "thanks-sorry", level: "A1", alts: [], also: [] }];

describe("site search", () => {
  it("ranks the exact headword first", () => {
    expect(searchSite(index, [], "apple").words.map((w) => w[0])).toEqual(["apple"]);
    expect(searchSite(index, [], "app").words.map((w) => w[0])).toEqual(["apple", "application"]);
  });
  it("matches Vietnamese without diacritics in every group", () => {
    const r = searchSite(index, phrases, "cam on");
    expect(r.words.map((w) => w[0])).toEqual(["thank"]);
    expect(r.phrases.map((p) => p.id)).toEqual(["cam-on"]);
    expect(searchSite(index, [], "hien tai don").lessons).toHaveLength(1);
    expect(searchSite(index, [], "fewer").guides).toHaveLength(1);
  });
  it("needs every word and returns nothing for an empty query", () => {
    expect(searchSite(index, [], "apple banana").words).toHaveLength(0);
    expect(searchSite(index, phrases, "  ").phrases).toHaveLength(0);
  });
});
