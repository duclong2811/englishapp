import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { phraseBatches } from "@/content/phrases/vi";
import { getPhrase, getPhrases, relatedPhrases } from ".";
import { PHRASE_TOPIC_IDS, phraseBatchSchema } from "./schema";
import { fold, searchPhrases, slugify, type PhraseHit } from "./search";

const LEVELS = ["a1", "a2", "b1", "b2", "c1", "c2"];
const lessonExists = (id: string) => LEVELS.some((l) => existsSync(`src/content/grammar/${l}/${id}.json`));

describe("phrase content", () => {
  it("parses every batch, numbered in order", () => {
    phraseBatches.forEach((b, i) => {
      const parsed = phraseBatchSchema.safeParse(b);
      expect(parsed.error?.issues ?? [], `batch ${i + 1}`).toEqual([]);
      expect(parsed.data?.batch).toBe(i + 1);
    });
  });

  it("has unique ids and Vietnamese wordings", () => {
    const ids = getPhrases().map((p) => p.id);
    expect(ids.length).toBe(new Set(ids).size);
    const wordings = getPhrases().flatMap((p) => [p.vi, ...p.also].map(fold));
    expect(wordings.filter((w, i) => wordings.indexOf(w) !== i)).toEqual([]);
  });

  it("does not say the same thing twice in slightly different words", () => {
    // Particles that change the tone but not what is said ("nhé", "đi", "rồi"…). Very short wordings are skipped.
    const filler = new Set("nhe nha a oi vay di roi day".split(" "));
    const core = (s: string) => fold(s).split(" ").filter((w) => !filler.has(w)).join(" ");
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const p of getPhrases()) {
      for (const w of new Set([p.vi, ...p.also].map(core).filter((w) => w.split(" ").length >= 2))) {
        const other = seen.get(w);
        if (other && other !== p.id) clashes.push(`${p.id} ~ ${other} («${w}»)`);
        else seen.set(w, p.id);
      }
    }
    expect(clashes).toEqual([]);
  });

  it("links only to grammar lessons that exist", () => {
    for (const p of getPhrases()) if (p.lesson) expect(lessonExists(p.lesson), `${p.id} → ${p.lesson}`).toBe(true);
  });

  it("does not repeat the main English among the other ways to say it", () => {
    for (const p of getPhrases()) expect(p.alts.map((a) => fold(a.en)), p.id).not.toContain(fold(p.en));
  });

  it("covers every topic", () => {
    for (const t of PHRASE_TOPIC_IDS) expect(getPhrases().some((p) => p.topic === t), t).toBe(true);
  });

  it("finds related phrases in the same topic", () => {
    const p = getPhrases()[0];
    const rel = relatedPhrases(p);
    expect(rel.length).toBeGreaterThan(0);
    expect(rel.every((r) => r.topic === p.topic && r.id !== p.id)).toBe(true);
    expect(getPhrase(p.id)).toBe(p);
  });
});

describe("phrase search", () => {
  const index: PhraseHit[] = [
    { id: "xin-loi-vi-den-muon", vi: "Xin lỗi vì đến muộn", en: "Sorry I'm late.", topic: "thanks-sorry", level: "A1", alts: [], also: ["Xin lỗi tôi đến trễ"] },
    { id: "xin-loi", vi: "Xin lỗi", en: "Sorry.", topic: "thanks-sorry", level: "A1", alts: ["Excuse me."], also: [] },
    { id: "den-gio-di-ngu", vi: "Đến giờ đi ngủ rồi", en: "It's time for bed.", topic: "daily", level: "A1", alts: [], also: [] },
  ];

  it("folds Vietnamese to plain letters", () => {
    expect(fold("Đến giờ ĐI NGỦ rồi!")).toBe("den gio di ngu roi");
    expect(slugify("Xin lỗi vì đến muộn")).toBe("xin-loi-vi-den-muon");
  });

  it("matches with or without diacritics, Vietnamese or English", () => {
    expect(searchPhrases(index, "xin loi").map((h) => h.id)).toEqual(["xin-loi", "xin-loi-vi-den-muon"]);
    expect(searchPhrases(index, "đến trễ").map((h) => h.id)).toEqual(["xin-loi-vi-den-muon"]);
    expect(searchPhrases(index, "excuse").map((h) => h.id)).toEqual(["xin-loi"]);
    expect(searchPhrases(index, "  ")).toEqual([]);
    expect(searchPhrases(index, "đi ngủ muộn")).toEqual([]);
  });
});
