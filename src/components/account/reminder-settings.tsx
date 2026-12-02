"use client";

import { useEffect, useState, type FormEvent } from "react";
import { postJson } from "@/lib/account/viewer";
import { card, input, primary } from "./ui";
import { PushSettings } from "./push-settings";

type Settings = { enabled: boolean; time: string; tz: string | null };

export function ReminderSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [zone, setZone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    void fetch("/api/reminders", { signal: controller.signal })
      .then(async (r) => {
        if (!r.ok) throw new Error();
        const data = await r.json() as Settings;
        setSettings(data);
        setZone(tz);
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setError("Chưa tải được cài đặt. Hãy tải lại trang.");
        setLoading(false);
      });
    return () => controller.abort();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings || saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const res = await postJson<Settings>("/api/reminders", { ...settings, tz: zone }, "PUT");
      if (!res.ok) setError(res.data.error ?? "Chưa lưu được. Hãy thử lại.");
      else {
        setSettings(res.data);
        setNotice("Đã lưu cài đặt nhắc học.");
      }
    } catch {
      setError("Kiểm tra kết nối rồi thử lại.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-labelledby="reminder-heading" className={card}>
      <h2 id="reminder-heading" className="text-lg font-semibold">Nhắc học</h2>
      <p className="mt-1 text-ink-soft">Chọn giờ nhắc vào những ngày bạn chưa học.</p>
      {loading && <p className="mt-3 text-ink-soft">Đang tải…</p>}
      {settings && (
        <form onSubmit={save} className="mt-4 flex flex-col items-start gap-3">
          <label className="inline-flex min-h-11 items-center gap-3">
            <input type="checkbox" name="reminder-enabled" checked={settings.enabled} disabled={saving}
              onChange={(e) => { setNotice(""); setSettings({ ...settings, enabled: e.target.checked }); }}
              className="size-5 accent-accent focus-visible:outline-2 focus-visible:outline-accent" />
            Bật nhắc học
          </label>
          <label className="flex items-center gap-3">
            <span className="shrink-0">Giờ nhắc</span>
            <input type="time" name="reminder-time" value={settings.time} required disabled={saving}
              onChange={(e) => { setNotice(""); setSettings({ ...settings, time: e.target.value }); }} className={input} />
          </label>
          <p className="text-sm text-ink-soft">Múi giờ khi lưu: <span translate="no">{zone}</span></p>
          <button type="submit" disabled={saving} className={primary}>{saving ? "Đang lưu…" : "Lưu giờ nhắc"}</button>
        </form>
      )}
      <div aria-live="polite">
        {error && <p className="mt-3 text-mistake">{error}</p>}
        {notice && <p className="mt-3 text-correct">{notice}</p>}
      </div>
      {settings && <PushSettings zone={zone} />}
    </section>
  );
}
