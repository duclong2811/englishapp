import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { z } from "zod";
import { fromOtherSite, jsonError, needUser } from "@/lib/server/api";
import { vapidConfig, type PushEnv } from "./crypto";

export function getVapid() {
  let env: PushEnv;
  try { env = getCloudflareContext().env as PushEnv; }
  catch {
    env = {
      VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY,
      VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY,
      VAPID_SUBJECT: process.env.VAPID_SUBJECT,
    };
  }
  return vapidConfig(env);
}

export async function authorizePush(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  return needUser();
}

export async function boundedPushBody<T>(request: Request, schema: z.ZodType<T>): Promise<T | Response> {
  const max = 4096;
  if (Number(request.headers.get("content-length")) > max) return jsonError(413, "Dữ liệu quá lớn.");
  if (!/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) return jsonError(415, "Cần gửi dữ liệu JSON.");
  if (!request.body) return jsonError(400, "Dữ liệu không hợp lệ.");
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  try {
    let length = 0;
    let text = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > max) {
        await reader.cancel();
        return jsonError(413, "Dữ liệu quá lớn.");
      }
      text += decoder.decode(value, { stream: true });
    }
    const parsed = schema.safeParse(JSON.parse(text + decoder.decode()));
    if (parsed.success) return parsed.data;
  } catch { /* Return the same validation error for malformed JSON. */ }
  return jsonError(400, "Dữ liệu không hợp lệ.");
}
