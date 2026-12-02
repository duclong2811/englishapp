import { DatabaseSync } from "node:sqlite";
import { expect, it, vi } from "vitest";
import type { SqlDb, SqlStatement } from "../server/db";
import { runPushSchedule } from "./cron";
import { encodeBase64 } from "./crypto";
import { inactivityInterval, recentSlot, zonedTime } from "./schedule";
import { PUSH_SCHEMA } from "./schema";

it("handles 15-minute windows and local time over midnight and DST", () => {
  const now = Date.parse("2026-11-23T04:00:00Z");
  expect(zonedTime(now, "America/St_Johns")).toEqual({ day: "2026-11-23", minute: 30 });
  expect(recentSlot(now, "Asia/Seoul", (minute) => minute === 12 * 60 + 46)).toEqual({ day: "2026-11-23", minute: 766 });
  expect(recentSlot(now, "Asia/Seoul", (minute) => minute === 12 * 60 + 45)).toBeUndefined();
  expect(recentSlot(Date.parse("2026-11-22T15:00:00Z"), "Asia/Seoul", (minute) => minute === 1435)).toEqual({
    day: "2026-11-22", minute: 1435,
  });
  expect(recentSlot(Date.parse("2026-03-08T07:00:00Z"), "America/New_York", (minute) => minute === 150)).toBeUndefined();
  expect(inactivityInterval("2026-11-23", "2026-11-21")).toBe(1);
  expect(inactivityInterval("2026-11-23", "2026-11-20")).toBe(2);
  expect(inactivityInterval("2026-11-23", "2026-11-09")).toBe(7);
});

it("sends eligible reminders once, removes expired relays, and sends vocabulary to opted-in learners", async () => {
  const sqlite = new DatabaseSync(":memory:");
  const db: SqlDb = { prepare: (sql) => statement(sql, []) };
  function statement(sql: string, bindings: unknown[]): SqlStatement {
    return {
      bind: (...values) => statement(sql, values),
      first: async <T>() => (sqlite.prepare(sql).get(...(bindings as never[])) as T | undefined) ?? null,
      all: async <T>() => ({ results: sqlite.prepare(sql).all(...(bindings as never[])) as T[] }),
      run: async () => sqlite.prepare(sql).run(...(bindings as never[])),
    };
  }
  sqlite.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY, status TEXT);
    CREATE TABLE reminders (user_id INTEGER PRIMARY KEY, enabled INT, time TEXT, tz TEXT, last_sent_day TEXT, last_active_day TEXT, updated_at TEXT);
    CREATE TABLE progress (user_id INT, key TEXT, value TEXT);
    INSERT INTO users VALUES (1, 'active'), (2, 'active'), (3, 'active'), (4, 'active'), (5, 'locked');
    INSERT INTO reminders VALUES
      (1, 1, '20:00', 'Asia/Seoul', NULL, '2026-11-22', NULL),
      (2, 1, '20:00', 'Asia/Seoul', NULL, '2026-11-23', NULL),
      (3, 1, '20:00', 'Asia/Seoul', '2026-11-22', '2026-11-19', NULL),
      (5, 1, '20:00', 'Asia/Seoul', NULL, NULL, NULL);`);
  for (const sql of PUSH_SCHEMA) sqlite.exec(sql);

  const keys = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const jwk = await crypto.subtle.exportKey("jwk", keys.privateKey);
  const web = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const p256dh = encodeBase64(new Uint8Array(await crypto.subtle.exportKey("raw", web.publicKey)));
  const auth = encodeBase64(new Uint8Array(16));
  const insert = sqlite.prepare("INSERT INTO push_subscriptions (user_id,endpoint,p256dh,auth,created_at) VALUES (?,?,?,?,?)");
  for (const [id, key] of [[1, "one"], [1, "gone"], [2, "studied"], [3, "abandoned"], [4, "words"], [5, "locked"]] as const) {
    insert.run(id, "https://fcm.googleapis.com/fcm/send/" + key, p256dh, auth, "2026-11-22");
  }
  sqlite.exec(`INSERT INTO push_word_settings (user_id, enabled, every_hours, start, end, tz) VALUES (4, 1, 2, '08:00', '21:00', 'Asia/Seoul');
    INSERT INTO progress VALUES (4, 'vocab:srs:v1', '{"cards":{"tea":{"due":"2026-11-22","last_review":"2026-11-21"}}}');`);

  const fetcher = vi.fn(async (url: string) => new Response(null, { status: url.endsWith("/gone") ? 410 : 201 }));
  vi.stubGlobal("fetch", fetcher);
  try {
    const env = {
      DB: db, VAPID_PUBLIC_KEY: encodeBase64(new Uint8Array(await crypto.subtle.exportKey("raw", keys.publicKey))),
      VAPID_PRIVATE_KEY: jwk.d, VAPID_SUBJECT: "mailto:test@example.invalid",
      ASSETS: { fetch: async (url: string) => Response.json(url.endsWith("swipe-a1.json") ? [{ id: "tea", word: "tea", meaning: "trà" }] : []) },
    };
    const time = Date.parse("2026-11-23T11:00:00Z");
    await Promise.all([runPushSchedule(env, time), runPushSchedule(env, time)]);
    await runPushSchedule(env, time);
    expect(fetcher.mock.calls.map(([url]) => url.split("/").at(-1)).sort()).toEqual(["gone", "one", "words"]);
    expect(sqlite.prepare("SELECT last_sent_day FROM reminders WHERE user_id = 1").get()?.last_sent_day).toBe("2026-11-23");
    expect(sqlite.prepare("SELECT 1 FROM push_subscriptions WHERE endpoint LIKE '%/gone'").get()).toBeUndefined();
  } finally { vi.unstubAllGlobals(); sqlite.close(); }
});
