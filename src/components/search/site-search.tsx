"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PhraseHit } from "@/lib/phrases/search";
import { searchSite, type SiteIndex } from "@/lib/search/site";

const GUIDE_GROUP: Record<string, string> = {
  grammar: "Phân biệt ngữ pháp",
  words: "Từ dễ nhầm",
  mistakes: "Lỗi hay mắc",
  study: "Mẹo học",
  ielts: "IELTS",
  idioms: "Cách nói tự nhiên",
  work: "Tiếng Anh công việc",
};
const TRY = ["cảm ơn", "xin lỗi", "present perfect", "fewer", "đặt phòng", "phỏng vấn"];

type Data = { site: SiteIndex; phrases: PhraseHit[] };
let loading: Promise<Data> | null = null;
function load(): Promise<Data> {
  loading ??= Promise.all([
    fetch("/data/search.json").then((r) => r.json() as Promise<SiteIndex>),
    fetch("/data/phrases.json").then((r) => r.json() as Promise<PhraseHit[]>),
  ])
    .then(([site, phrases]) => ({ site, phrases }))
    .catch((e) => {
      loading = null;
      throw e;
    });
  return loading;
}

const row =
  "flex min-h-14 flex-col justify-center gap-0.5 px-4 py-2.5 transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent";

function Group({ title, count, more, children }: { title: string; count: number; more?: ReactNode; children: ReactNode }) {
  if (!count) return null;
  return (
    <section className="card overflow-hidden">
      <header className="flex items-baseline justify-between gap-3 border-b border-line px-4 py-3">
        <h2 className="font-semibold">{title}</h2>
        {more}
      </header>
      <ul className="divide-y divide-line">{children}</ul>
    </section>
  );
}

/** One search box for the whole site: phrases, words, grammar lessons and guides. */
export function SiteSearch() {
  const [q, setQ] = useState("");
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const initial = new URLSearchParams(window.location.search).get("q") ?? "";
    load().then(
      (d) => {
        setData(d);
        setQ(initial);
      },
      () => setFailed(true),
    );
  }, []);

  function change(value: string) {
    setQ(value);
    const url = new URL(window.location.href);
    if (value.trim()) url.searchParams.set("q", value);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", url);
  }

  const r = data ? searchSite(data.site, data.phrases, q) : null;
  const total = r ? r.phrases.length + r.words.length + r.lessons.length + r.guides.length : 0;
  const typed = q.trim().length > 0;
  // An English query that names a word or a grammar point shows those groups before the phrases.
  const englishFirst = Boolean(
    r &&
    /^[\x00-\x7f]+$/.test(q) &&
    (r.words.length || r.lessons.length) &&
    r.words.concat(r.lessons).some((w) => w[1].toLowerCase().startsWith(q.trim().toLowerCase().split(" ")[0])),
  );
  const phrasesGroup = r ? (
    <Group
      key="phrases"
      title="Câu"
      count={r.phrases.length}
      more={
        <Link href={`/cau?q=${encodeURIComponent(q.trim())}`} className="text-sm font-medium text-accent hover:underline">
          Xem trong Tra câu →
        </Link>
      }
    >
      {r.phrases.map((p) => (
        <li key={p.id}>
          <Link href={`/cau/${p.id}`} className={row}>
            <span className="font-medium">{p.vi}</span>
            <span className="en text-ink-soft" lang="en">
              {p.en}
            </span>
          </Link>
        </li>
      ))}
    </Group>
  ) : null;
  const wordsGroup = r ? (
    <Group key="words" title="Từ vựng" count={r.words.length}>
      {r.words.map(([id, word, level, meaning]) => (
        <li key={id}>
          <Link href={`/vocabulary/word/${encodeURIComponent(id)}`} className={row}>
            <span className="flex items-baseline gap-2">
              <span className="en text-lg font-semibold" lang="en">
                {word}
              </span>
              <span className="text-xs font-semibold text-ink-soft" translate="no">
                {level}
              </span>
            </span>
            <span className="line-clamp-1 text-sm text-ink-soft">{meaning}</span>
          </Link>
        </li>
      ))}
    </Group>
  ) : null;
  const lessonsGroup = r ? (
    <Group key="lessons" title="Bài học ngữ pháp" count={r.lessons.length}>
      {r.lessons.map(([id, title, level, summary]) => (
        <li key={id}>
          <Link href={`/lessons/${id}`} className={row}>
            <span className="flex items-baseline gap-2">
              <span className="font-medium">{title}</span>
              <span className="text-xs font-semibold text-ink-soft" translate="no">
                {level}
              </span>
            </span>
            <span className="line-clamp-1 text-sm text-ink-soft">{summary}</span>
          </Link>
        </li>
      ))}
    </Group>
  ) : null;
  const guidesGroup = r ? (
    <Group key="guides" title="Cẩm nang" count={r.guides.length}>
      {r.guides.map(([id, title, category, summary]) => (
        <li key={id}>
          <Link href={`/guides/${id}`} className={row}>
            <span className="font-medium">{title}</span>
            <span className="line-clamp-1 text-sm text-ink-soft">
              {GUIDE_GROUP[category] ?? ""} · {summary}
            </span>
          </Link>
        </li>
      ))}
    </Group>
  ) : null;

  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Tìm kiếm</h1>
      <p className="mt-2 text-ink-soft sm:text-lg">Gõ tiếng Việt (có dấu hay không đều được) hoặc tiếng Anh.</p>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="mt-5 max-w-2xl">
        <label htmlFor="site-q" className="sr-only">
          Tìm câu, từ, bài học
        </label>
        <input
          ref={field}
          id="site-q"
          type="search"
          autoFocus
          autoComplete="off"
          enterKeyHint="search"
          value={q}
          onChange={(e) => change(e.target.value)}
          placeholder="Ví dụ: cảm ơn, present perfect, fewer…"
          className="min-h-14 w-full rounded-2xl border border-line bg-sheet px-4 text-lg outline-none transition-colors focus:border-accent"
        />
      </form>

      <div aria-live="polite" className="mt-6">
        {failed ? (
          <p className="text-mistake">Không tải được dữ liệu tìm kiếm. Kiểm tra mạng rồi tải lại trang.</p>
        ) : !data ? (
          <p className="text-ink-soft">Đang tải…</p>
        ) : !typed ? (
          <div>
            <p className="text-sm text-ink-soft">Thử tìm:</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {TRY.map((t) => (
                <li key={t}>
                  <button
                    type="button"
                    onClick={() => {
                      change(t);
                      field.current?.focus();
                    }}
                    className="min-h-11 rounded-full border border-line bg-sheet px-4 text-sm font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    {t}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : total === 0 ? (
          <div className="card max-w-2xl p-5">
            <p className="font-semibold">Chưa thấy kết quả cho «{q.trim()}».</p>
            <p className="mt-1 text-ink-soft">
              Thử từ khác ngắn hơn, hoặc{" "}
              <Link href={`/cau?q=${encodeURIComponent(q.trim())}`} className="font-medium text-accent hover:underline">
                hỏi cách nói câu này trong Tra câu
              </Link>
              .
            </p>
          </div>
        ) : r ? (
          <div className="grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
            {englishFirst ? [wordsGroup, lessonsGroup, guidesGroup, phrasesGroup] : [phrasesGroup, wordsGroup, lessonsGroup, guidesGroup]}
          </div>
        ) : null}
      </div>
    </div>
  );
}
