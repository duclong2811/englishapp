import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import catalog from "../../../tools/vocab/emoji-catalog.json";
import data from "@/content/vocab/word-images.json";

vi.mock("server-only", () => ({}));
const { getVocabData } = await import("./data");
const vocab = await getVocabData();

const dir = join(process.cwd(), "public", "word-images");
const names = new Set((catalog as { name: string }[]).map((c) => c.name));
const images = data.images as { id: string; image: string; meaning: string }[];
const skipped = data.skipped as { id: string; reason: string }[];

/** Levels that may have pictures: concrete words are taught there. */
const LEVELS = ["A1", "A2"];
const POS = ["noun", "verb", "adjective"];

describe("word pictures", () => {
  it.each(images.map((e) => [e.id, e] as const))("%s has a picture that matches the meaning taught", (id, e) => {
    const word = vocab.getStudyWord(id);
    expect(word, `${id} is not a study word`).toBeTruthy();
    expect(LEVELS, `${id}: pictures are only for A1–A2`).toContain(word!.level);
    // The entry repeats the first meaning exactly, so whoever added it checked the sense being taught.
    expect(e.meaning, `${id}: "meaning" must be copied from the first meaning`).toBe(word!.meanings[0].vi);
    expect(POS, `${id}: first meaning must be a noun, verb or adjective`).toContain(word!.meanings[0].pos);
    expect(names.has(e.image), `${id}: "${e.image}" is not in tools/vocab/emoji-catalog.json`).toBe(true);
    const file = join(dir, `${e.image}.svg`);
    expect(existsSync(file), `${id}: missing public/word-images/${e.image}.svg (run npm run images -- fetch ${e.image})`).toBe(true);
    expect(readFileSync(file, "utf8").trimStart().startsWith("<svg"), `${e.image}.svg is not an SVG`).toBe(true);
    expect(statSync(file).size, `${e.image}.svg is too large`).toBeLessThan(40_000);
  });

  it("uses each picture once, lists each word once, and keeps the list sorted", () => {
    const ids = [...images.map((e) => e.id), ...skipped.map((e) => e.id)];
    expect(new Set(ids).size, "a word is listed twice (images or skipped)").toBe(ids.length);
    const pics = images.map((e) => e.image);
    expect(new Set(pics).size, "two words share a picture").toBe(pics.length);
    expect(images.map((e) => e.id)).toEqual([...images.map((e) => e.id)].sort());
    for (const s of skipped) expect(s.reason.trim().length, `${s.id}: give a reason`).toBeGreaterThan(5);
  });

  it("has no unused picture files", () => {
    const used = new Set(images.map((e) => `${e.image}.svg`));
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".svg")) : [];
    for (const f of files) expect(used.has(f), `public/word-images/${f} is not used`).toBe(true);
  });
});
