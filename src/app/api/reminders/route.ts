import { z } from "zod";
import { fromOtherSite, json, jsonError, needUser } from "@/lib/server/api";

const MAX_BYTES = 1024;
const settingsSchema = z.object({
  enabled: z.boolean(),
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/),
  tz: z.string().min(1).max(80).refine((tz) => {
    if (!/^[A-Za-z0-9_+/-]+$/.test(tz)) return false;
    try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; }
    catch { return false; }
  }),
});

export async function GET(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  const row = await ctx.db.prepare("SELECT enabled, time, tz FROM reminders WHERE user_id = ?")
    .bind(ctx.user.id).first<{ enabled: number; time: string; tz: string }>();
  return json({ enabled: Boolean(row?.enabled), time: row?.time ?? "20:00", tz: row?.tz ?? null });
}

export async function PUT(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
    return jsonError(415, "Cần gửi dữ liệu JSON.");
  }
  if (Number(request.headers.get("content-length")) > MAX_BYTES) return jsonError(413, "Dữ liệu quá lớn.");
  const reader = request.body?.getReader();
  const decoder = new TextDecoder();
  let raw: unknown;
  try {
    let length = 0;
    let text = "";
    while (reader) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > MAX_BYTES) {
        await reader.cancel();
        return jsonError(413, "Dữ liệu quá lớn.");
      }
      text += decoder.decode(value, { stream: true });
    }
    raw = JSON.parse(text + decoder.decode());
  } catch {
    return jsonError(400, "Cài đặt nhắc học không hợp lệ.");
  }
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return jsonError(400, "Giờ hoặc múi giờ không hợp lệ.");
  const { enabled, time, tz } = parsed.data;
  await ctx.db.prepare(
    `INSERT INTO reminders (user_id, enabled, time, tz, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET enabled = excluded.enabled, time = excluded.time,
     tz = excluded.tz, updated_at = excluded.updated_at`,
  ).bind(ctx.user.id, Number(enabled), time, tz, new Date().toISOString()).run();
  return json(parsed.data);
}
