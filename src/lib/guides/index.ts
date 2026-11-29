import { guideFiles } from "@/content/guides";
import { GUIDE_CATEGORIES, guideSchema, type Guide, type GuideCategory } from "./schema";

const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];
const CATEGORY_ORDER = Object.keys(GUIDE_CATEGORIES) as GuideCategory[];

let cache: Guide[] | undefined;

/** Every guide, by category then from the lowest level up. */
export function getGuides(): Guide[] {
  cache ??= guideFiles
    .map((g) => guideSchema.parse(g))
    .sort(
      (a, b) =>
        CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
        LEVEL_ORDER.indexOf(a.levels[0]) - LEVEL_ORDER.indexOf(b.levels[0]) ||
        a.title.localeCompare(b.title, "vi"),
    );
  return cache;
}

export function getGuide(id: string) {
  return getGuides().find((g) => g.id === id);
}

export { levelLabel } from "./level";
