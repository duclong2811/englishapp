import { describe, expect, it } from "vitest";
import { isSyncKey, mergeValues } from "@/lib/sync/merge";
import { batchPoints, HABIT_KEY, habitWeek, localDate, readHabit, streak } from "./state";
import { swipeAction } from "./swipe";

describe("study habits", () => {
  const date = new Date(2026, 0, 5, 1);
  const days = { "2026-01-04": { xp: 10 }, "2026-01-03": { xp: 20 }, "2026-01-01": { xp: 10 } };

  it("keeps yesterday's streak until today ends and stops at a missed day", () => {
    expect(localDate(date)).toBe("2026-01-05");
    expect(streak(days, date)).toBe(2);
    expect(streak({ ...days, "2026-01-05": { xp: 1 } }, date)).toBe(3);
    expect(streak(days, new Date(2026, 0, 6))).toBe(0);
    expect(habitWeek(new Date(2026, 0, 4))).toEqual([
      "2025-12-29", "2025-12-30", "2025-12-31", "2026-01-01", "2026-01-02", "2026-01-03", "2026-01-04",
    ]);
  });

  it("awards review and swipe points only in complete batches", () => {
    expect(batchPoints(0, 9, 10)).toEqual({ points: 0, remainder: 9 });
    expect(batchPoints(9, 1, 10)).toEqual({ points: 10, remainder: 0 });
    expect(batchPoints(18, 1, 20)).toEqual({ points: 0, remainder: 19 });
    expect(batchPoints(19, 23, 20)).toEqual({ points: 40, remainder: 2 });
  });

  it("syncs one shared calendar, keeping daily maxima and the latest goal", () => {
    const one = JSON.stringify({ days, goal: 10, at: "2026-01-04T12:00:00.000Z" });
    const two = JSON.stringify({ days: { "2026-01-04": { xp: 30 }, "2026-01-05": { xp: 12 } }, goal: 50, at: "2026-01-05T12:00:00.000Z" });
    const merged = mergeValues(HABIT_KEY, one, two);
    expect(isSyncKey(HABIT_KEY)).toBe(true);
    expect(isSyncKey("ko:habit:v1")).toBe(false);
    expect(merged).toBe(mergeValues(HABIT_KEY, two, one));
    expect(merged).toBe(mergeValues(HABIT_KEY, merged, merged));
    expect(readHabit(merged)).toEqual({
      days: { ...days, "2026-01-04": { xp: 30 }, "2026-01-05": { xp: 12 } },
      goal: 50, at: "2026-01-05T12:00:00.000Z",
    });
    expect(readHabit('{"goal":99, "days":{"bad":{"xp":2}}}')).toEqual({ days: {}, goal: 20, at: "" });
  });

  it("uses the dominant swipe axis, ignoring taps and downward swipes", () => {
    expect(swipeAction(4, 8)).toBeUndefined();
    expect(swipeAction(2, 70)).toBeUndefined();
    expect(swipeAction(19, -70)).toBe("next");
    expect(swipeAction(-70, -15)).toBe("unknown");
    expect(swipeAction(60, 10)).toBe("known");
  });
});
