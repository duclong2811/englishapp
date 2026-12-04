"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { searchPhrases, type PhraseHit } from "@/lib/phrases/search";
import { PostForm } from "./post-form";

let loading: Promise<PhraseHit[]> | null = null;
function loadIndex() {
  loading ??= fetch("/data/phrases.json")
    .then((r) => (r.ok ? (r.json() as Promise<PhraseHit[]>) : []))
    .catch(() => {
      loading = null;
      return [];
    });
  return loading;
}

const EXAMPLES = ["xin lỗi đến muộn", "tính tiền", "dạo này thế nào", "đau đầu"];

/** The search box of Tra câu: type Vietnamese (with or without accents) or English. */
export function PhraseFinder({ total }: { total: number }) {
  const id = useId();
  const [q, setQ] = useState("");
  const [index, setIndex] = useState<PhraseHit[] | null>(null);
  const [asking, setAsking] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q");
    if (initial) {
      void loadIndex().then((idx) => {
        setIndex(idx);
        setQ(initial);
      });
    }
  }, []);

  function change(value: string) {
    setQ(value);
    setAsking(false);
    if (!index) void loadIndex().then(setIndex);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  const hits = index ? searchPhrases(index, q) : [];
  const typed = q.trim().length >= 2;

  return (
    <section aria-labelledby={`${id}-label`} className="oli rounded-2xl border border-line p-5 sm:p-7">
      <label id={`${id}-label`} htmlFor={`${id}-q`} className="text-lg font-semibold">
        Bạn muốn nói gì bằng tiếng Anh?
      </label>
      <input
        ref={field}
        id={`${id}-q`}
        type="search"
        value={q}
        onChange={(e) => change(e.target.value)}
        onFocus={() => void loadIndex().then(setIndex)}
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="search"
        placeholder="Gõ tiếng Việt, có dấu hay không đều được"
        className="mt-3 block min-h-14 w-full rounded-xl border border-line bg-sheet px-4 text-lg text-ink placeholder:text-ink-soft/70 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
      />
      {!typed ? (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <span>{total} câu. Thử:</span>
          {EXAMPLES.map((e) => (
            <button
              key={e}
              type="button"
              onClick={() => {
                change(e);
                field.current?.focus();
              }}
              className="inline-flex min-h-11 items-center rounded-full border border-line bg-sheet px-3 font-medium text-ink transition-colors hover:border-accent"
            >
              {e}
            </button>
          ))}
        </p>
      ) : null}

      <div aria-live="polite">
        {typed && index && hits.length ? (
          <ul className="mt-4 flex flex-col gap-2">
            {hits.map((h) => (
              <li key={h.id}>
                <Link
                  href={`/cau/${h.id}`}
                  className="flex min-h-14 flex-col justify-center rounded-xl border border-line bg-sheet px-4 py-2 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <span className="font-medium text-pretty">{h.vi}</span>
                  <span className="en text-lg text-pretty" lang="en">
                    {h.en}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {typed && index && !hits.length ? (
          <div className="mt-4 rounded-xl border border-dashed border-line bg-sheet p-4">
            <p className="text-pretty">
              Chưa có câu «{q.trim()}». Gửi câu hỏi, Ban biên soạn sẽ trả lời và thêm vào Tra câu.
            </p>
            {asking ? (
              <div className="mt-4">
                <PostForm kind="question" initial={q.trim()} next={`/cau?q=${encodeURIComponent(q.trim())}`} />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAsking(true)}
                className="mt-3 inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Hỏi câu này
              </button>
            )}
          </div>
        ) : null}
        {typed && !index ? <p className="mt-4 text-ink-soft">Đang tải…</p> : null}
      </div>
    </section>
  );
}
