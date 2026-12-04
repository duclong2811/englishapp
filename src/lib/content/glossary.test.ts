import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import glossary from "@/content/glossary.json";

/** Every text file of lesson, guide and beginner content. */
function contentFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? contentFiles(path) : /\.(json|ts)$/.test(name) ? [path] : [];
  });
}

describe("glossary", () => {
  const terms = glossary.terms as Record<string, { term: string; short: string }>;

  it("has short explanations without nested terms", () => {
    for (const [key, t] of Object.entries(terms)) {
      expect(key, key).toMatch(/^[a-z0-9-]+$/);
      expect(t.short.length, key).toBeLessThanOrEqual(260);
      expect(t.short, key).not.toMatch(/\{\{/);
    }
  });

  it("knows every {{term}} used in content", () => {
    for (const file of ["src/content/grammar", "src/content/guides", "src/content/foundation", "src/content/ko/grammar"].flatMap(contentFiles)) {
      for (const m of readFileSync(file, "utf8").matchAll(/\{\{([^}|]+)(?:\|[^}]+)?\}\}/g)) {
        expect(terms[m[1].trim()], `${file}: {{${m[1]}}}`).toBeDefined();
      }
    }
  });
});
