import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { sitemapPaths } = await import("../../../tools/seo/sitemap.mjs");
const { getVocabData } = await import("@/lib/vocab/data");
const { getGrammarLessons } = await import("@/lib/grammar/lessons");
const { KO_GRAMMAR_LESSONS } = await import("@/content/ko/grammar");
const { koTopics } = await import("@/lib/ko/topics");

const paths: string[] = await sitemapPaths();
const set = new Set(paths);

describe("sitemap", () => {
  it("lists each page once, without private pages", () => {
    expect(set.size).toBe(paths.length);
    for (const p of paths) expect(p, p).not.toMatch(/^\/(api|admin|account|login)\b|\/saved\//);
  });

  it("covers every word, lesson and Korean page the app builds", async () => {
    const { getStudyWords, getTopics } = await getVocabData();
    for (const w of getStudyWords()) expect(set.has(`/vocabulary/word/${encodeURIComponent(w.id)}`), w.id).toBe(true);
    for (const t of getTopics()) expect(set.has(`/vocabulary/topic/${t.id}`), t.id).toBe(true);
    for (const l of await getGrammarLessons()) expect(set.has(`/lessons/${l.id}`), l.id).toBe(true);
    for (const l of KO_GRAMMAR_LESSONS) expect(set.has(`/ko/grammar/${l.id}`), l.id).toBe(true);
    for (const t of koTopics("A")) expect(set.has(`/ko/vocabulary/topic/${t.id}`), t.id).toBe(true);
    expect(paths.filter((p) => p.startsWith("/vocabulary/word/")).length).toBe(getStudyWords().length);
  });
});
