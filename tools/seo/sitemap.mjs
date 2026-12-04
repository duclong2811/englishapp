// Writes public/sitemap.xml and public/robots.txt for the address in
// src/lib/seo/site.json. Lists every page worth finding on Google.
// Runs in prebuild after the vocabulary and grammar emitters, because it
// reads their output (public/data) for the word and lesson ids.
import { readdir, readFile, writeFile } from "node:fs/promises";

const root = new URL("../../", import.meta.url);
const read = async (path) => readFile(new URL(path, root), "utf8");
const json = async (path) => JSON.parse(await read(path));
export const SITE = JSON.parse(await readFile(new URL("src/lib/seo/site.json", root), "utf8")).url;
const files = async (dir, pattern) => (await readdir(new URL(dir, root))).filter((f) => pattern.test(f)).sort();

/** Paths of the public pages, most important first. */
export async function sitemapPaths() {
  const paths = [
    "/", "/lessons", "/vocabulary", "/foundation", "/guides", "/cau", "/speaking", "/tests", "/flashcards",
    "/ko", "/ko/hangul", "/ko/grammar", "/ko/vocabulary", "/ko/vocabulary/a", "/privacy", "/terms",
  ];

  for (const f of await files("src/content/foundation/", /^day-\d+\.json$/)) paths.push(`/foundation/${(await json(`src/content/foundation/${f}`)).day}`);

  for (const f of await files("public/data/grammar/", /^[a-c][12]\.json$/)) {
    for (const lesson of await json(`public/data/grammar/${f}`)) paths.push(`/lessons/${lesson.id}`);
  }

  for (const f of await files("src/content/guides/", /\.json$/)) paths.push(`/guides/${(await json(`src/content/guides/${f}`)).id}`);

  const topics = new Set();
  for (const f of await files("src/content/phrases/vi/", /^batch-\d+\.json$/)) {
    for (const p of (await json(`src/content/phrases/vi/${f}`)).phrases) {
      topics.add(p.topic);
      paths.push(`/cau/${p.id}`);
    }
  }
  for (const t of topics) paths.push(`/cau/chu-de/${t}`);

  for (const f of await files("src/content/speaking/lessons/", /\.json$/)) paths.push(`/speaking/${(await json(`src/content/speaking/lessons/${f}`)).topic}`);

  for (const level of ["a1", "a2", "b1", "b2", "c1", "c2"]) {
    paths.push(`/vocabulary/level/${level}`);
    // Word lists show 100 words a page (PAGE_SIZE in src/components/vocab/level-list.tsx).
    const pages = Math.ceil((await json(`public/data/vocab/${level}.json`)).words.length / 100);
    for (let page = 2; page <= pages; page++) paths.push(`/vocabulary/level/${level}/${page}`);
  }
  for (const file of await json("public/data/vocab/topics.json")) for (const t of file.topics) paths.push(`/vocabulary/topic/${t.id}`);
  const words = new Set();
  for (const f of await files("public/data/vocab/", /^[a-c][12]\.json$/)) {
    for (const batch of (await json(`public/data/vocab/${f}`)).vi) for (const e of batch.entries) words.add(e.id);
  }
  for (const id of words) paths.push(`/vocabulary/word/${encodeURIComponent(id)}`);

  const ids = (source) => [...source.matchAll(/^ {4}id: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
  for (const id of ids(await read("src/content/ko/hangul.ts"))) paths.push(`/ko/hangul/${id}`);
  for (const f of await files("src/content/ko/grammar/full/", /^unit\d+\.ts$/)) {
    for (const id of ids(await read(`src/content/ko/grammar/full/${f}`))) paths.push(`/ko/grammar/${id}`);
  }
  for (const t of (await json("src/content/ko/vocab/topics-a.json")).topics) paths.push(`/ko/vocabulary/topic/${t.id}`);

  return [...new Set(paths)];
}

/**
 * AI crawlers kept out by the owner's decision: model training, AI search and assistants that fetch
 * pages. robots.txt is a request; Cloudflare's "Block AI bots" setting enforces it at the edge.
 * Google-Extended stops use in Gemini; AI Overviews in Google Search use Googlebot and cannot be
 * refused without leaving Google Search.
 */
export const AI_BOTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "anthropic-ai",
  "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider",
  "Meta-ExternalAgent", "Meta-ExternalFetcher", "FacebookBot", "Amazonbot", "cohere-ai", "cohere-training-data-crawler",
  "Diffbot", "Omgilibot", "YouBot", "DuckAssistBot", "MistralAI-User", "ImagesiftBot", "Timpibot",
];

/** Private and tool pages that should stay out of search results (they also send noindex). */
export const DISALLOW = ["/api/", "/admin", "/account", "/login", "/flashcards/saved/", "/ko/flashcards/saved/"];

const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

if (import.meta.url === `file://${process.argv[1]}`) {
  const paths = await sitemapPaths();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths
    .map((p) => `  <url><loc>${escape(SITE + p)}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
  await writeFile(new URL("public/sitemap.xml", root), xml);
  const robots = [
    "# Search engines: welcome, except private and tool pages.",
    "User-agent: *",
    "Allow: /",
    ...DISALLOW.map((p) => `Disallow: ${p}`),
    "",
    "# AI crawlers (training, AI search and AI assistants) may not use this site's content.",
    ...AI_BOTS.map((bot) => `User-agent: ${bot}`),
    "Disallow: /",
    "",
    `Sitemap: ${SITE}/sitemap.xml`,
    "",
  ].join("\n");
  await writeFile(new URL("public/robots.txt", root), robots);
  console.log(`sitemap: ${paths.length} pages`);
}
