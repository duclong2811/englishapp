import type { SqlDb } from "../server/db";
import { sendPush, type Subscription, type Vapid } from "./crypto";
import type { PushMessage } from "./messages";

export type SubscriptionRow = Subscription & { id: number; user_id: number };

export async function deliver(db: SqlDb, vapid: Vapid, row: SubscriptionRow, message: PushMessage, now: Date, ttl: number) {
  const status = await sendPush(vapid, row, message, ttl);
  if (status === 404 || status === 410) {
    await db.prepare("DELETE FROM push_subscriptions WHERE id = ? AND user_id = ? AND p256dh = ? AND auth = ?")
      .bind(row.id, row.user_id, row.p256dh, row.auth).run();
  } else if (status >= 200 && status < 300) {
    await db.prepare("UPDATE push_subscriptions SET last_ok_at = ? WHERE id = ? AND user_id = ?")
      .bind(now.toISOString(), row.id, row.user_id).run();
  }
  return status;
}
