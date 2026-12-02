"use client";

import { postJson } from "@/lib/account/viewer";

const SW_SCOPE = "/";

export async function existingPushSubscription() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) return null;
  const registration = await navigator.serviceWorker.getRegistration(SW_SCOPE);
  return registration?.pushManager.getSubscription() ?? null;
}

export async function enablePush(publicKey: string) {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") throw new Error("Hãy cho phép thông báo trong cài đặt của trình duyệt.");
  await navigator.serviceWorker.register("/sw.js", { scope: SW_SCOPE, type: "module" });
  const registration = await navigator.serviceWorker.ready;
  const key = Uint8Array.from(atob(publicKey.replace(/-/g, "+").replace(/_/g, "/")), (value) => value.charCodeAt(0));
  let current = await registration.pushManager.getSubscription();
  const existingKey = current?.options.applicationServerKey;
  if (current && existingKey && (existingKey.byteLength !== key.length ||
    new Uint8Array(existingKey).some((byte, i) => byte !== key[i]))) {
    await current.unsubscribe();
    current = null;
  }
  const subscription = current ?? await registration.pushManager.subscribe({
    userVisibleOnly: true, applicationServerKey: key,
  });
  try {
    const data = subscription.toJSON();
    const response = await postJson("/api/push/subscribe", {
      endpoint: subscription.endpoint, p256dh: data.keys?.p256dh, auth: data.keys?.auth,
    });
    if (!response.ok) throw new Error(response.data.error ?? "Chưa bật được thông báo. Hãy thử lại.");
    return subscription;
  } catch (error) {
    if (!current) await subscription.unsubscribe().catch(() => false);
    throw error;
  }
}

export async function disablePush(subscription?: PushSubscription | null) {
  const current = subscription ?? await existingPushSubscription();
  if (!current) return;
  const response = await postJson("/api/push/subscribe", { endpoint: current.endpoint }, "DELETE");
  if (!response.ok) throw new Error(response.data.error ?? "Chưa tắt được thông báo. Hãy thử lại.");
  await current.unsubscribe();
}

export async function stopPushOnLogout() {
  const subscription = await existingPushSubscription();
  if (!subscription) return;
  try { await disablePush(subscription); }
  finally { await subscription.unsubscribe().catch(() => false); }
}
