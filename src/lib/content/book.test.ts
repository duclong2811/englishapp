import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { getGrammarLessons } = await import("@/lib/grammar/lessons");
const { getGuides } = await import("@/lib/guides");

/** Pages upgraded to the textbook-page standard (they have `book`) must meet it in full (docs/page-standard.md). */
describe("textbook-page standard", async () => {
  const lessons = (await getGrammarLessons()).filter((l) => l.book);
  const guides = getGuides().filter((g) => g.book);

  it("has the pilot pages upgraded", () => {
    expect(lessons.some((l) => l.id === "present-perfect-experience")).toBe(true);
    expect(guides.some((g) => g.id === "since-vs-for")).toBe(true);
  });

  it.each(lessons.map((l) => [l.id, l] as const))("lesson %s explains every rule simply", (_, l) => {
    for (const s of l.sections) if (s.rule) expect(s.easy, `${l.id}: ${s.heading}`).toBeTruthy();
  });

  it.each(guides.map((g) => [g.id, g] as const))("guide %s has at least one plain-words box", (_, g) => {
    expect(g.sections.some((s) => s.easy)).toBe(true);
  });

  it.each([...lessons, ...guides].map((p) => [p.id, p.book!] as const))("%s has linked sources and distinct answers", (_, b) => {
    for (const s of b.sources) expect(s.url, s.title).toMatch(/^https:\/\//);
    const quick = new Set(b.quick);
    for (const f of b.faq) expect(quick.has(f.a), f.q).toBe(false);
  });
});
