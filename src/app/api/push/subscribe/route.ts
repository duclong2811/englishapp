import { z } from "zod";
import { json, jsonError } from "@/lib/server/api";
import { authorizePush, boundedPushBody, getVapid } from "@/lib/push/api";
import { validEndpoint, validSubscription } from "@/lib/push/crypto";

const endpoint = z.object({ endpoint: z.string().max(2500).refine(validEndpoint) });
const subscription = endpoint.extend({ p256dh: z.string().max(90), auth: z.string().max(24) });

export async function POST(request: Request) {
  const ctx = await authorizePush(request);
  if (ctx instanceof Response) return ctx;
  if (!getVapid()) return jsonError(503, "Thông báo chưa được bật trên máy chủ.");
  const sub = await boundedPushBody(request, subscription);
  if (sub instanceof Response) return sub;
  if (!await validSubscription(sub)) return jsonError(400, "Thiết bị gửi thông tin đăng ký không hợp lệ.");
  const result = await ctx.db.prepare(
    `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth, created_at)
     SELECT ?, ?, ?, ?, ? WHERE
       (SELECT COUNT(*) FROM push_subscriptions WHERE user_id = ?) < 8
       OR EXISTS (SELECT 1 FROM push_subscriptions WHERE user_id = ? AND endpoint = ?)
     ON CONFLICT(endpoint) DO UPDATE SET
       user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
       created_at = excluded.created_at, last_ok_at = NULL, last_test_at = push_subscriptions.last_test_at
     WHERE push_subscriptions.user_id = excluded.user_id
       OR (push_subscriptions.p256dh = excluded.p256dh AND push_subscriptions.auth = excluded.auth)
     RETURNING id`,
  ).bind(ctx.user.id, sub.endpoint, sub.p256dh, sub.auth, new Date().toISOString(),
    ctx.user.id, ctx.user.id, sub.endpoint).first();
  if (!result) return jsonError(409, "Chưa bật được trên thiết bị này. Hãy kiểm tra số thiết bị đã đăng ký.");
  return json({ enabled: true });
}

export async function DELETE(request: Request) {
  const ctx = await authorizePush(request);
  if (ctx instanceof Response) return ctx;
  const body = await boundedPushBody(request, endpoint);
  if (body instanceof Response) return body;
  await ctx.db.prepare("DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint = ?")
    .bind(ctx.user.id, body.endpoint).run();
  return json({ enabled: false });
}
