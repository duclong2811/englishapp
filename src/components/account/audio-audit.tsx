"use client";

import { useRef, useState } from "react";
import { ttsText, ttsUrl } from "@/lib/speaking/speaker";
import { VOICES, type VoiceId } from "@/lib/speaking/voices";
import { AdminOnly } from "./admin-page";
import { card, secondary } from "./ui";

/** Words that often end in a short consonant, where clipping is easiest to hear, plus longer items as controls. */
const SAMPLES = [
  "cat", "book", "stop", "help", "night", "big", "bed", "fish", "watch", "think",
  "milk", "desk", "salt", "bus", "phone", "orange", "get used to", "breakfast",
  "difficult", "important", "beautiful", "comfortable", "environment", "nevertheless",
  "thoroughly", "bona fide", "I like it.",
];

type Result = {
  text: string;
  variant: "raw" | "app";
  sent: string;
  duration: number;
  leadMs: number;
  tailMs: number;
  endRms: number;
  clipped: boolean;
  url: string;
};

const THRESHOLD = 0.01;
const sampleRms = (d: Float32Array, from: number, to: number) => {
  let s = 0;
  for (let i = from; i < to; i++) s += d[i] * d[i];
  return Math.sqrt(s / Math.max(1, to - from));
};

/** Decodes the audio and measures silence at both ends and loudness in the last 30 ms. */
async function analyse(ctx: AudioContext, blob: Blob) {
  const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
  const d = buf.getChannelData(0);
  const sr = buf.sampleRate;
  let first = 0;
  while (first < d.length && Math.abs(d[first]) < THRESHOLD) first++;
  let last = d.length - 1;
  while (last > 0 && Math.abs(d[last]) < THRESHOLD) last--;
  const win = Math.round(sr * 0.03);
  const endRms = sampleRms(d, Math.max(0, d.length - win), d.length);
  const tailMs = ((d.length - 1 - last) / sr) * 1000;
  return {
    duration: buf.duration,
    leadMs: (first / sr) * 1000,
    tailMs,
    endRms,
    // Sound still going in the very last samples = the file ends mid-sound.
    clipped: tailMs < 40 && endRms > 0.02,
    buffer: buf,
  };
}

export function AudioAudit() {
  return <AdminOnly>{() => <Audit />}</AdminOnly>;
}

function Audit() {
  const [voice, setVoice] = useState<VoiceId>(VOICES[0].id);
  const [results, setResults] = useState<Result[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ctxRef = useRef<AudioContext | null>(null);
  const buffers = useRef(new Map<string, AudioBuffer>());

  async function run() {
    setBusy(true);
    setError("");
    setResults([]);
    const ctx = (ctxRef.current ??= new AudioContext());
    await ctx.resume();
    const out: Result[] = [];
    for (const text of SAMPLES) {
      for (const variant of ["raw", "app"] as const) {
        const sent = variant === "raw" ? text : ttsText(text);
        if (variant === "app" && sent === text) continue;
        try {
          const res = await fetch(ttsUrl(sent, voice));
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          const a = await analyse(ctx, blob);
          const url = URL.createObjectURL(blob);
          buffers.current.set(url, a.buffer);
          out.push({ text, variant, sent, url, duration: a.duration, leadMs: a.leadMs, tailMs: a.tailMs, endRms: a.endRms, clipped: a.clipped });
          setResults([...out]);
        } catch (e) {
          setError(`"${sent}": ${e instanceof Error ? e.message : "lỗi"}. Kiểm tra giọng đọc AI có bật trên Cloudflare không.`);
        }
      }
    }
    setBusy(false);
  }

  function playElement(url: string) {
    void new Audio(url).play();
  }

  /** Plays the decoded sound through Web Audio with 300 ms of silence after it. */
  function playPadded(url: string) {
    const ctx = ctxRef.current;
    const buf = buffers.current.get(url);
    if (!ctx || !buf) return;
    const padded = ctx.createBuffer(buf.numberOfChannels, buf.length + Math.round(buf.sampleRate * 0.3), buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) padded.copyToChannel(buf.getChannelData(c), c);
    const src = ctx.createBufferSource();
    src.buffer = padded;
    src.connect(ctx.destination);
    src.start();
  }

  const raw = results.filter((r) => r.variant === "raw");
  const app = results.filter((r) => r.variant === "app");
  const clippedRaw = raw.filter((r) => r.clipped).length;
  const clippedApp = app.filter((r) => r.clipped).length;

  return (
    <div className="flex flex-col gap-4">
      <section className={card}>
        <p className="text-sm text-ink-soft text-pretty">
          Gọi giọng đọc AI cho {SAMPLES.length} mẫu, giải mã file âm thanh và đo khoảng lặng ở đầu và cuối. File bị coi là{" "}
          <span className="font-semibold text-mistake">cụt</span> khi ở 30 ms cuối vẫn còn tiếng mà gần như không có khoảng lặng.
          Mỗi từ được thử hai cách: gửi nguyên từ (<em>raw</em>) và cách app đang gửi (thêm dấu chấm).
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm">
            Giọng{" "}
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value as VoiceId)}
              className="ml-1 min-h-11 rounded-xl border border-line bg-sheet px-3"
            >
              {VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => void run()} disabled={busy} className={`${secondary} min-h-11`}>
            {busy ? `Đang kiểm tra… ${results.length}` : "Chạy kiểm tra"}
          </button>
        </div>
        {error ? <p className="mt-3 text-sm text-mistake">{error}</p> : null}
        {results.length ? (
          <p className="mt-3 text-sm" role="status">
            Gửi nguyên từ: <span className="font-semibold tabular-nums">{clippedRaw}/{raw.length}</span> file cụt · Cách app gửi:{" "}
            <span className="font-semibold tabular-nums">{clippedApp}/{app.length}</span> file cụt
          </p>
        ) : null}
      </section>

      {results.length ? (
        <div className="overflow-x-auto rounded-2xl border border-line bg-sheet">
          <table className="w-full min-w-[40rem] text-sm tabular-nums">
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="px-3 py-2 font-medium">Gửi đi</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Dài</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Lặng đầu</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Lặng cuối</th>
                <th scope="col" className="px-3 py-2 text-right font-medium">Âm lượng cuối</th>
                <th scope="col" className="px-3 py-2 font-medium">Kết quả</th>
                <th scope="col" className="px-3 py-2 font-medium">Nghe</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.url} className="border-b border-line last:border-0">
                  <td className="px-3 py-2">
                    <span lang="en">{r.sent}</span>
                    <span className="ml-1 text-xs text-ink-soft">{r.variant === "raw" ? "raw" : "app"}</span>
                  </td>
                  <td className="px-3 py-2 text-right">{r.duration.toFixed(2)} s</td>
                  <td className="px-3 py-2 text-right">{Math.round(r.leadMs)} ms</td>
                  <td className="px-3 py-2 text-right">{Math.round(r.tailMs)} ms</td>
                  <td className="px-3 py-2 text-right">{r.endRms.toFixed(3)}</td>
                  <td className={`px-3 py-2 font-semibold ${r.clipped ? "text-mistake" : "text-correct"}`}>{r.clipped ? "Cụt" : "Đủ"}</td>
                  <td className="px-3 py-2">
                    <span className="flex gap-2">
                      <button type="button" onClick={() => playElement(r.url)} className="text-accent hover:underline">
                        Như app
                      </button>
                      <button type="button" onClick={() => playPadded(r.url)} className="text-accent hover:underline">
                        Thêm lặng
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
