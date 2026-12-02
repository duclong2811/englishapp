import { z } from "zod";
import { SAVED_KEY } from "@/lib/saved-decks";
import { HABIT_KEY, readHabit } from "@/lib/habit/state";
import type { SqlDb } from "@/lib/server/db";
import { fromOtherSite, json, jsonError, needUser } from "@/lib/server/api";
import { readProgress, totals } from "@/lib/account/summary";
import { mergeValues, SYNC_KEYS } from "@/lib/sync/merge";

const MAX_BYTES = 1_500_000;
const body = z.object({ values: z.record(z.string(), z.string()) });

// The compare-and-swap keeps simultaneous saves from overwriting another device's merge.
async function syncConcurrent(db: SqlDb, userId: number, key: string, local: string, remote: string | undefined, now: string) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const merged = mergeValues(key, remote, local);
    if (merged === remote) return merged;
    const update = remote === undefined
      ? db.prepare("INSERT OR IGNORE INTO progress (user_id, key, value, updated_at) VALUES (?, ?, ?, ?) RETURNING value")
          .bind(userId, key, merged, now)
      : db.prepare("UPDATE progress SET value = ?, updated_at = ? WHERE user_id = ? AND key = ? AND value = ? RETURNING value")
          .bind(merged, now, userId, key, remote);
    if (await update.first()) return merged;
    remote = (await db.prepare("SELECT value FROM progress WHERE user_id = ? AND key = ?")
      .bind(userId, key).first<{ value: string }>())?.value;
  }
  return null;
}

/**
 * Syncs learning progress: the browser sends what it has, the server merges it
 * with what other devices sent, stores the result and returns it.
 */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  const text = await request.text();
  if (text.length > MAX_BYTES) return jsonError(413, "Dữ liệu tiến độ quá lớn.");
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return jsonError(400, "Dữ liệu không hợp lệ.");
  }
  const parsed = body.safeParse(raw);
  if (!parsed.success) return jsonError(400, "Dữ liệu không hợp lệ.");

  const stored = await ctx.db
    .prepare("SELECT key, value FROM progress WHERE user_id = ?")
    .bind(ctx.user.id)
    .all<{ key: string; value: string }>();
  const server = new Map(stored.results.map((r) => [r.key, r.value]));
  const now = new Date().toISOString();
  const values: Record<string, string> = {};
  for (const key of SYNC_KEYS) {
    const local = parsed.data.values[key];
    const remote = server.get(key);
    if (local === undefined && remote === undefined) continue;
    if (key.endsWith(SAVED_KEY) || key === HABIT_KEY) {
      const merged = local === undefined ? remote : await syncConcurrent(ctx.db, ctx.user.id, key, local, remote, now);
      if (merged === null) return jsonError(409, "Chưa đồng bộ được tiến độ. Hãy thử lại.");
      if (merged !== undefined) values[key] = merged;
      if (key === HABIT_KEY && local !== undefined) {
        const latestDay = Object.keys(readHabit(merged).days).at(-1);
        if (latestDay) await ctx.db.prepare(
          `INSERT INTO reminders (user_id, last_active_day, updated_at) VALUES (?, ?, ?)
           ON CONFLICT (user_id) DO UPDATE SET last_active_day = excluded.last_active_day
           WHERE reminders.last_active_day IS NULL OR reminders.last_active_day < excluded.last_active_day`,
        ).bind(ctx.user.id, latestDay, now).run();
      }
      continue;
    }
    const merged = mergeValues(key, remote, local);
    values[key] = merged;
    if (merged !== remote) {
      await ctx.db
        .prepare(
          "INSERT INTO progress (user_id, key, value, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT (user_id, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
        )
        .bind(ctx.user.id, key, merged, now)
        .run();
    }
  }
  const t = totals(readProgress(values));
  await ctx.db
    .prepare(
      `INSERT INTO user_stats (user_id, words, lessons, tests, active_at) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET words = excluded.words, lessons = excluded.lessons, tests = excluded.tests,
       active_at = CASE WHEN user_stats.words != excluded.words OR user_stats.lessons != excluded.lessons OR user_stats.tests != excluded.tests
         THEN excluded.active_at ELSE user_stats.active_at END`,
    )
    .bind(ctx.user.id, t.words, t.lessons, t.tests, t.words || t.lessons || t.tests ? now : null)
    .run();
  return json({ values });
}
