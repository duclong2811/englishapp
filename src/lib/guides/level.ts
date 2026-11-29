/** "B1–C1" for a range, "A2" for one level. */
export function levelLabel(levels: readonly string[]) {
  return levels.length > 1 ? `${levels[0]}–${levels[levels.length - 1]}` : levels[0];
}
