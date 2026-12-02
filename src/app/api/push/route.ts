import { z } from "zod";
import { json, jsonError } from "@/lib/server/api";
import { authorizePush, boundedPushBody, getVapid } from "@/lib/push/api";
import { validEndpoint } from "@/lib/push/crypto";
import { deliver, type SubscriptionRow } from "@/lib/push/db";
import { DEFAULT_WORD_SETTINGS } from "@/lib/push/messages";
import { timePattern } from "@/lib/push/schedule";

const settings = z.object({
  enabled: z.boolean(), hours: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  start: z.string().regex(timePattern), end: z.string().regex(timePattern),
  tz: z.string().min(1).max(80).refine((tz) => {
    try { new Intl.DateTimeFormat("vi", { timeZone: tz }); return true; }
    catch { return false; }
  }),
}).refine(({ start, end }) => start < end);

export async function GET(request: Request) {
  const ctx = await authorizePush(request);
  if (ctx instanceof Response) return ctx;
  const config = getVapid();
  if (!config) return json({ publicKey: null });
  const row = await ctx.db.prepare("SELECT enabled, every_hours AS hours, start, end FROM push_word_settings WHERE user_id = ?")
    .bind(ctx.user.id).first<{ enabled: number; hours: number; start: string; end: string }>();
  return json({ publicKey: config.publicKey, words: row ? { ...row, enabled: Boolean(row.enabled) } : DEFAULT_WORD_SETTINGS });
}

export async function PUT(request: Request) {
  const ctx = await authorizePush(request);
  if (ctx instanceof Response) return ctx;
  if (!getVapid()) return jsonError(503, "Thông báo chưa được bật trên máy chủ.");
  const body = await boundedPushBody(request, settings);
  if (body instanceof Response) return body;
  const { enabled, hours, start, end, tz } = body;
  await ctx.db.prepare(
    `INSERT INTO push_word_settings (user_id, enabled, every_hours, start, end, tz) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET enabled = excluded.enabled, every_hours = excluded.every_hours,
     start = excluded.start, end = excluded.end, tz = excluded.tz`,
  ).bind(ctx.user.id, Number(enabled), hours, start, end, tz).run();
  return json({ enabled, hours, start, end });
}

export async function POST(request: Request) {
  const ctx = await authorizePush(request);
  if (ctx instanceof Response) return ctx;
  const config = getVapid();
  if (!config) return jsonError(503, "Thông báo chưa được bật trên máy chủ.");
  const body = await boundedPushBody(request, z.object({ endpoint: z.string().max(2500).refine(validEndpoint) }));
  if (body instanceof Response) return body;
  const row = await ctx.db.prepare("SELECT * FROM push_subscriptions WHERE user_id = ? AND endpoint = ?")
    .bind(ctx.user.id, body.endpoint).first<SubscriptionRow>();
  if (!row) return jsonError(404, "Hãy bật lại thông báo trên thiết bị này.");
  const now = new Date();
  const reserved = await ctx.db.prepare(
    `UPDATE push_subscriptions SET last_test_at = ? WHERE id = ? AND user_id = ?
     AND (last_test_at IS NULL OR last_test_at < ?) RETURNING id`,
  ).bind(now.toISOString(), row.id, ctx.user.id, new Date(+now - 60_000).toISOString()).first();
  if (!reserved) return jsonError(429, "Đợi một phút rồi gửi thử lại nhé.");
  try {
    const code = await deliver(ctx.db, config, row, {
      kind: "reminder", title: "Thông báo thử", body: "Thiết bị này đã nhận được thông báo từ Vở tiếng Anh.", href: "/",
    }, now, 60);
    if (code === 404 || code === 410) return jsonError(410, "Đăng ký đã hết hạn. Hãy bật lại thông báo.");
    if (code >= 200 && code < 300) return json({ sent: true });
  } catch { /* Show a retryable message without exposing provider details. */ }
  return jsonError(502, "Chưa gửi được thông báo thử. Hãy thử lại sau.");
}
