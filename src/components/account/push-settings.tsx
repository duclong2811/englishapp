"use client";

import { useEffect, useState, type FormEvent } from "react";
import { postJson } from "@/lib/account/viewer";
import { disablePush, enablePush, existingPushSubscription } from "@/lib/push/client";
import { DEFAULT_WORD_SETTINGS } from "@/lib/push/messages";
import { input, primary, secondary } from "./ui";

type WordSettings = typeof DEFAULT_WORD_SETTINGS;
type Device = "supported" | "ios-install" | "unsupported";

function getDevice(): Device {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone;
  if (ios && !standalone) return "ios-install";
  return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window ? "supported" : "unsupported";
}

export function PushSettings({ zone }: { zone: string }) {
  const [publicKey, setPublicKey] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("unsupported");
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [words, setWords] = useState<WordSettings>(DEFAULT_WORD_SETTINGS);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/push", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return;
        const data = await response.json() as { publicKey: string | null; words?: WordSettings };
        if (!data.publicKey || controller.signal.aborted) return;
        const state = getDevice();
        const current = state === "supported" && Notification.permission === "granted"
          ? await existingPushSubscription().catch(() => null) : null;
        if (controller.signal.aborted) return;
        setDevice(state);
        setSubscription(current);
        setWords(data.words ?? DEFAULT_WORD_SETTINGS);
        setPublicKey(data.publicKey);
      }).catch(() => {});
    return () => controller.abort();
  }, []);

  async function run(action: () => Promise<void>) {
    setPending(true);
    setError("");
    setNotice("");
    try { await action(); }
    catch (error) { setError(error instanceof Error ? error.message : "Chưa xong. Hãy thử lại."); }
    finally { setPending(false); }
  }

  async function saveWords(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (words.start >= words.end) {
      setError("Giờ kết thúc phải sau giờ bắt đầu trong cùng ngày.");
      return;
    }
    await run(async () => {
      const response = await postJson<WordSettings>("/api/push", { ...words, tz: zone }, "PUT");
      if (!response.ok) throw new Error(response.data.error ?? "Chưa lưu được lịch nhận từ.");
      setNotice("Đã lưu lịch nhận từ.");
    });
  }

  if (!publicKey) return null;

  return (
    <div className="mt-5 border-t border-line pt-5">
      <h3 className="font-semibold">Thông báo trên thiết bị này</h3>
      {device === "ios-install" ? (
        <div className="mt-2 text-ink-soft">
          <p>Trên iPhone, hãy mở Vở từ Màn hình chính để bật thông báo (iOS 16.4 trở lên).</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li>Mở trang này trong Safari và bấm Chia sẻ.</li>
            <li>Chọn Thêm vào Màn hình chính.</li>
            <li>Mở Vở từ biểu tượng vừa thêm, vào Nhắc học rồi bấm Bật thông báo.</li>
          </ol>
        </div>
      ) : device === "unsupported" ? (
        <p className="mt-2 text-ink-soft">Trình duyệt này chưa hỗ trợ thông báo của Vở.</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" disabled={pending} className={subscription ? secondary : primary} onClick={() => void run(async () => {
              if (subscription) {
                await disablePush(subscription);
                setSubscription(null);
                setNotice("Đã tắt thông báo trên thiết bị này.");
              } else {
                setSubscription(await enablePush(publicKey));
                setNotice("Đã bật thông báo trên thiết bị này.");
              }
            })}>{subscription ? "Tắt thông báo" : "Bật thông báo"}</button>
            {subscription && (
              <button type="button" disabled={pending} className={secondary} onClick={() => void run(async () => {
                const response = await postJson("/api/push", { endpoint: subscription.endpoint });
                if (response.status === 404 || response.status === 410) {
                  await subscription.unsubscribe().catch(() => false);
                  setSubscription(null);
                }
                if (!response.ok) throw new Error(response.data.error ?? "Chưa gửi được thông báo thử.");
                setNotice("Đã gửi thử. Xem thông báo trên thiết bị này.");
              })}>Gửi thử</button>
            )}
          </div>
          {subscription && (
            <form className="mt-5 space-y-3" onSubmit={saveWords}>
              <label className="inline-flex min-h-11 items-center gap-3 font-medium">
                <input type="checkbox" name="push-words" checked={words.enabled} disabled={pending}
                  onChange={(event) => setWords({ ...words, enabled: event.target.checked })}
                  className="size-5 accent-accent" />
                Gửi từ vựng định kỳ
              </label>
              {words.enabled && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="min-w-0">
                    <span className="mb-1 block text-sm">Gửi mỗi</span>
                    <select className={input} name="push-hours" disabled={pending} value={words.hours}
                      onChange={(event) => setWords({ ...words, hours: Number(event.target.value) })}>
                      {[1, 2, 3].map((hours) => <option key={hours} value={hours}>{hours} giờ</option>)}
                    </select>
                  </label>
                  <label className="min-w-0">
                    <span className="mb-1 block text-sm">Từ</span>
                    <input className={input} type="time" name="push-start" required value={words.start} disabled={pending}
                      onChange={(event) => setWords({ ...words, start: event.target.value })} />
                  </label>
                  <label className="min-w-0">
                    <span className="mb-1 block text-sm">Đến</span>
                    <input className={input} type="time" name="push-end" required value={words.end} disabled={pending}
                      onChange={(event) => setWords({ ...words, end: event.target.value })} />
                  </label>
                </div>
              )}
              <div><button type="submit" className={secondary} disabled={pending || !zone}>Lưu lịch nhận từ</button></div>
            </form>
          )}
        </>
      )}
      <div aria-live="polite">
        {error && <p className="mt-3 text-mistake">{error}</p>}
        {notice && <p className="mt-3 text-correct">{notice}</p>}
      </div>
    </div>
  );
}
