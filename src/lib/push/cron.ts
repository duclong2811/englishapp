import type { SqlDb } from "../server/db";
import { vapidConfig, type PushEnv, type Vapid } from "./crypto";
import { deliver, type SubscriptionRow } from "./db";
import type { PushMessage, PushWord } from "./messages";
import { dateDifference, inactivityInterval, minutes, recentSlot, zonedTime } from "./schedule";
import { PUSH_SCHEMA } from "./schema";

type Assets = { fetch(url: string): Promise<Response> };
export type ScheduledPushEnv = PushEnv & { DB?: SqlDb; ASSETS?: Assets };

type Recipient = {
  user_id: number;
  reminder_enabled: number | null; time: string | null; reminder_tz: string | null;
  last_sent_day: string | null; last_active_day: string | null; updated_at: string | null;
  words_enabled: number | null; every_hours: number | null; start: string | null; end: string | null;
  word_tz: string | null; last_slot: string | null;
};

type WordProgress = { due?: string; last_review?: string };
function readCards(raw?: string) {
  try {
    const { cards } = JSON.parse(raw ?? "{}") as { cards?: Record<string, WordProgress> };
    return Object.entries(cards ?? {}).filter(([, card]) => card && typeof card === "object");
  } catch { return []; }
}

function fitWords(words: PushWord[], userId: number): PushMessage {
  const selected: PushWord[] = [];
  for (const word of words) {
    const compact = { ...word, word: word.word.slice(0, 80), meaning: word.meaning.slice(0, 130),
      example: word.example && { text: word.example.text.slice(0, 125) } };
    const trial = { kind: "words", userId, words: [...selected, compact] };
    if (new TextEncoder().encode(JSON.stringify(trial)).length > 3900) break;
    selected.push(compact);
  }
  return { kind: "words", userId, words: selected };
}

async function loadWords(assets: Assets) {
  const words = await Promise.all(["a1", "a2", "b1", "b2", "c1", "c2"].map(async (level) => {
    const response = await assets.fetch(`https://vocab.internal/data/vocab/swipe-${level}.json`);
    if (!response.ok) throw new Error("Push vocabulary asset missing");
    return await response.json() as PushWord[];
  }));
  return new Map(words.flat().map((word) => [word.id, word]));
}

async function sendOne(db: SqlDb, vapid: Vapid, userId: number, message: PushMessage, now: Date, ttl: number) {
  const { results } = await db.prepare(
    "SELECT * FROM push_subscriptions WHERE user_id = ? ORDER BY COALESCE(last_ok_at, created_at) DESC, id DESC LIMIT 8",
  ).bind(userId).all<SubscriptionRow>();
  for (const row of results) {
    const status = await deliver(db, vapid, row, message, now, ttl);
    if (status !== 404 && status !== 410) return;
  }
}

const reminderLines = [
  "Dành vài phút học trong Vở tiếng Anh nhé.",
  "Một lượt ôn ngắn cũng đủ để bắt đầu.",
  "Hôm nay bạn muốn học tiếp bài nào?",
];

export async function runPushSchedule(env: ScheduledPushEnv, scheduledTime: number) {
  const config = vapidConfig(env);
  if (!env.DB || !config) return;
  const db: SqlDb = env.DB;
  const vapid: Vapid = config;
  for (const sql of PUSH_SCHEMA) await db.prepare(sql).run();
  const now = new Date(scheduledTime);
  let catalog: Promise<Map<string, PushWord>> | undefined;
  const assets = env.ASSETS;

  async function process(row: Recipient) {
    const reminderDay = row.reminder_enabled && row.time && row.reminder_tz
      ? zonedTime(scheduledTime, row.reminder_tz).day : null;
    const active = row.last_active_day ?? (row.updated_at && row.reminder_tz
      ? zonedTime(Date.parse(row.updated_at), row.reminder_tz).day : reminderDay);
    const reminderDue = reminderDay && row.time && row.reminder_tz && (!row.last_active_day || row.last_active_day < reminderDay) &&
      (!row.last_sent_day || dateDifference(reminderDay, row.last_sent_day) >= inactivityInterval(reminderDay, active ?? reminderDay)) &&
      recentSlot(scheduledTime, row.reminder_tz, (minute) => minute === minutes(row.time!));
    const slot = assets && row.words_enabled && row.word_tz && row.start && row.end && row.every_hours
      ? recentSlot(scheduledTime, row.word_tz, (minute) => minute >= minutes(row.start!) && minute < minutes(row.end!) &&
          (minute - minutes(row.start!)) % (row.every_hours! * 60) === 0)
      : null;
    const slotId = slot ? `${slot.day}:${String(slot.minute).padStart(4, "0")}` : null;
    const wordsDue = slotId && (!row.last_slot || row.last_slot < slotId);
    if (!reminderDue && !wordsDue) return;
    const progress = await db.prepare("SELECT value FROM progress WHERE user_id = ? AND key = 'vocab:srs:v1'")
      .bind(row.user_id).first<{ value: string }>();
    const cards = readCards(progress?.value);
    const countDue = cards.filter(([, card]) => Date.parse(card.due ?? "") <= scheduledTime).length;

    if (reminderDue) {
      // Reserve before delivery, including on retries and overlapping Cron invocations.
      const claim = await db.prepare(
        `UPDATE reminders SET last_sent_day = ? WHERE user_id = ? AND enabled = 1 AND time = ? AND tz = ?
         AND last_sent_day IS ? AND (last_active_day IS NULL OR last_active_day < ?) RETURNING user_id`,
      ).bind(reminderDay, row.user_id, row.time, row.reminder_tz, row.last_sent_day, reminderDay).first();
      if (claim) {
        const index = Math.floor(Date.parse(reminderDay) / 86_400_000) % reminderLines.length;
        await sendOne(db, vapid, row.user_id, {
          kind: "reminder", title: "Đến giờ học rồi",
          body: countDue ? `Bạn có ${countDue} thẻ từ đến hạn ôn.` : reminderLines[index],
          href: countDue ? "/vocabulary/review" : "/",
        }, now, 15 * 60);
      }
    }

    if (wordsDue && cards.length && assets) {
      const words = await (catalog ??= loadWords(assets));
      const known = cards.filter(([id]) => words.has(id)).sort(([, a], [, b]) => {
        const aDue = Date.parse(a.due ?? "") <= scheduledTime;
        const bDue = Date.parse(b.due ?? "") <= scheduledTime;
        return aDue === bDue ? (b.last_review ?? "").localeCompare(a.last_review ?? "") : Number(bDue) - Number(aDue);
      });
      // Retain due words first, rotating among a small pool across scheduled slots.
      const duePool = known.slice(0, Math.min(30, countDue || known.length));
      const pool = duePool.length >= 10 ? duePool : known.slice(0, 30);
      const offset = pool.length ? Math.floor(scheduledTime / 3_600_000) % pool.length : 0;
      const batch = [...pool.slice(offset), ...pool.slice(0, offset)].slice(0, 10).map(([id]) => words.get(id)!);
      if (!batch.length) return;
      const claim = await db.prepare(
        `UPDATE push_word_settings SET last_slot = ? WHERE user_id = ? AND enabled = 1 AND last_slot IS ?
         AND start = ? AND end = ? AND tz = ? AND every_hours = ? RETURNING user_id`,
      ).bind(slotId, row.user_id, row.last_slot, row.start, row.end, row.word_tz, row.every_hours).first();
      if (claim) await sendOne(db, vapid, row.user_id, fitWords(batch, row.user_id), now, 15 * 60);
    }
  }

  let cursor = 0;
  for (;;) {
    const { results } = await db.prepare(
      `SELECT p.user_id, r.enabled AS reminder_enabled, r.time, r.tz AS reminder_tz,
        r.last_sent_day, r.last_active_day, r.updated_at, w.enabled AS words_enabled,
        w.every_hours, w.start, w.end, w.tz AS word_tz, w.last_slot
       FROM (SELECT DISTINCT user_id FROM push_subscriptions WHERE user_id > ?) p
       JOIN users u ON u.id = p.user_id AND u.status = 'active'
       LEFT JOIN reminders r ON r.user_id = p.user_id
       LEFT JOIN push_word_settings w ON w.user_id = p.user_id
       WHERE r.enabled = 1 OR w.enabled = 1 ORDER BY p.user_id LIMIT 30`,
    ).bind(cursor).all<Recipient>();
    if (!results.length) break;
    cursor = results[results.length - 1].user_id;
    for (let i = 0; i < results.length; i += 5) {
      const batch = await Promise.allSettled(results.slice(i, i + 5).map(process));
      if (batch.some((item) => item.status === "rejected")) console.error("A scheduled push could not be processed.");
    }
  }
}
