import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { GRAMMAR_LEVELS } from "@/content/grammar/syllabus";
import { ILLUSTRATIONS } from "@/content/illustrations";
import { getGuides } from "./index";
import { GUIDE_CATEGORIES } from "./schema";

vi.mock("server-only", () => ({}));

const lessonIds = new Set(Object.values(GRAMMAR_LEVELS).flatMap((l) => l.syllabus.map((s) => s.id)));
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

describe("guides", () => {
  const guides = getGuides();
  it("have unique ids", () => {
    expect(new Set(guides.map((g) => g.id)).size).toBe(guides.length);
  });

  it.each(guides.map((g) => [g.id, g] as const))("%s is well formed", (_, g) => {
    // Levels in order, no gaps in the range.
    const idx = g.levels.map((l) => LEVELS.indexOf(l));
    for (let i = 1; i < idx.length; i++) expect(idx[i], "levels in order without gaps").toBe(idx[i - 1] + 1);
    if (g.category === "ielts") expect(g.band, "IELTS guides give a band").toBeTruthy();
    for (const q of g.quiz) {
      expect(q.answer, q.prompt).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.prompt).toBe(q.options.length);
    }
    // The right answer must not always sit in the same place, or the quiz gives itself away.
    if (g.quiz.length >= 3) expect(new Set(g.quiz.map((q) => q.answer)).size, "answers in more than one position").toBeGreaterThan(1);
    for (const s of g.sections) {
      expect(s.body.length + (s.points?.length ?? 0) + (s.table ? 1 : 0) + (s.examples?.length ?? 0), s.heading).toBeGreaterThan(0);
      for (const row of s.table?.rows ?? []) expect(row.length, s.heading).toBe(s.table!.head.length);
    }
    for (const id of g.related) expect(lessonIds.has(id), `related lesson ${id}`).toBe(true);
    const art = ILLUSTRATIONS[`guide-${g.id}`] ?? ILLUSTRATIONS[`guide-${g.category}`];
    expect(art, "illustration for the guide or its category").toBeTruthy();
    expect(existsSync(join(process.cwd(), "public", "illustrations", `${art}.svg`))).toBe(true);
  });
});

describe("guide backlog (docs/guide-backlog.json)", () => {
  const { topics } = JSON.parse(readFileSync(join(process.cwd(), "docs", "guide-backlog.json"), "utf8")) as {
    topics: { id: string; category: string; levels: string[]; title: string; angle: string }[];
  };
  it("has unique kebab-case ids and valid fields", () => {
    expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
    for (const t of topics) {
      expect(t.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(Object.keys(GUIDE_CATEGORIES)).toContain(t.category);
      expect(t.levels.length).toBeGreaterThan(0);
      for (const l of t.levels) expect(LEVELS).toContain(l);
      expect(t.title.length).toBeGreaterThan(4);
      expect(t.angle.length).toBeGreaterThan(10);
    }
  });
});
