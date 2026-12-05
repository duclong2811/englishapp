/**
 * Site-wide search (/tim). Runs in the browser over public/data/search.json and
 * public/data/phrases.json. Vietnamese matches with or without diacritics.
 */
import { fold, searchPhrases, type PhraseHit } from "@/lib/phrases/search";

/** [id, headword, level, meaning] */
export type WordRow = [string, string, string, string];
/** [id, title, level, summary] */
export type LessonRow = [string, string, string, string];
/** [id, title, category, summary] */
export type GuideRow = [string, string, string, string];
export type SiteIndex = { words: WordRow[]; lessons: LessonRow[]; guides: GuideRow[] };

export type SiteResults = {
  phrases: PhraseHit[];
  words: WordRow[];
  lessons: LessonRow[];
  guides: GuideRow[];
};

const pad = (s: string) => ` ${fold(s)} `;

type Prepared = { words: [WordRow, string, string][]; lessons: [LessonRow, string, string][]; guides: [GuideRow, string, string][] };
const cache = new WeakMap<SiteIndex, Prepared>();

function prepare(index: SiteIndex): Prepared {
  let p = cache.get(index);
  if (!p) {
    p = {
      words: index.words.map((w) => [w, pad(w[1]), pad(w[3])]),
      lessons: index.lessons.map((l) => [l, pad(l[1]), pad(l[3])]),
      guides: index.guides.map((g) => [g, pad(g[1]), pad(g[3])]),
    };
    cache.set(index, p);
  }
  return p;
}

/**
 * Every query word must appear (as the start of a word). A hit in the title (or the headword)
 * ranks above a hit only in the summary (or the meaning); an exact headword ranks first.
 */
function rank<T>(rows: [T, string, string][], words: string[], exact: string, limit: number): T[] {
  const scored: { row: T; score: number; i: number }[] = [];
  rows.forEach(([row, title, body], i) => {
    let score = 0;
    for (const w of words) {
      const needle = ` ${w}`;
      if (title.includes(needle)) score += 2;
      else if (body.includes(needle)) score += 1;
      else return;
    }
    if (title === exact) score += 10;
    else if (title.startsWith(exact)) score += 3;
    scored.push({ row, score, i });
  });
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).slice(0, limit).map((s) => s.row);
}

export function searchSite(index: SiteIndex, phrases: PhraseHit[], query: string, limit = 8): SiteResults {
  const q = fold(query);
  if (!q) return { phrases: [], words: [], lessons: [], guides: [] };
  const words = q.split(" ");
  const p = prepare(index);
  const exact = ` ${q} `;
  return {
    phrases: searchPhrases(phrases, query, limit),
    words: rank(p.words, words, exact, limit),
    lessons: rank(p.lessons, words, exact, limit),
    guides: rank(p.guides, words, exact, limit),
  };
}
