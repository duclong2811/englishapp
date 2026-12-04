"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { postJson } from "@/lib/account/viewer";
import type { FullPost, PostStatus } from "@/lib/phrases/posts";
import { ago } from "./admin-format";
import { AdminOnly } from "./admin-page";
import { CommentQueue } from "./comment-review";
import { card, input, primary, secondary } from "./ui";

const TABS: { id: PostStatus; label: string }[] = [
  { id: "pending", label: "Chờ duyệt" },
  { id: "approved", label: "Đã đăng" },
  { id: "rejected", label: "Đã từ chối" },
];

/** Review queue for Tra câu: questions get an answer before they are published; suggestions are published as written. */
export function PhraseReview() {
  return <AdminOnly>{() => <Sections />}</AdminOnly>;
}

function Sections() {
  const [view, setView] = useState<"comments" | "questions">("comments");
  return (
    <div className="flex flex-col gap-6">
      <div role="group" aria-label="Loại bài gửi" className="flex gap-1 border-b border-line">
        {(
          [
            ["comments", "Bình luận"],
            ["questions", "Câu hỏi và câu góp"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-pressed={view === id}
            onClick={() => setView(id)}
            className={`-mb-px min-h-11 border-b-2 px-4 font-semibold ${view === id ? "border-accent text-accent" : "border-transparent text-ink-soft hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {view === "comments" ? <CommentQueue /> : <Queue />}
    </div>
  );
}

function Queue() {
  const [tab, setTab] = useState<PostStatus>("pending");
  const [data, setData] = useState<{ posts: FullPost[]; pending: number } | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      fetch(`/api/admin/phrases?status=${tab}`, { cache: "no-store" }).then(async (res) => {
        if (res.ok) setData(await res.json());
        else setError("Không tải được danh sách.");
      }),
    [tab],
  );

  useEffect(() => {
    void fetch(`/api/admin/phrases?status=${tab}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d ? setData(d) : setError("Không tải được danh sách.")));
  }, [tab]);

  async function act(post: FullPost, status: PostStatus, answer?: string) {
    setError("");
    const { ok, data: d } = await postJson(`/api/admin/phrases/${post.id}`, { status, answer }, "PATCH");
    if (ok) await load();
    else setError(d.error ?? "Chưa lưu được.");
  }

  async function remove(post: FullPost) {
    if (!window.confirm("Xóa hẳn bài gửi này?")) return;
    await fetch(`/api/admin/phrases/${post.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="flex flex-col gap-5">
      <div role="group" aria-label="Trạng thái" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            aria-pressed={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium ${
              tab === t.id ? "border-accent bg-accent text-accent-ink" : "border-line bg-sheet hover:border-accent"
            }`}
          >
            {t.label}
            {t.id === "pending" && data ? ` (${data.pending})` : ""}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-mistake">
          {error}
        </p>
      ) : null}
      {!data ? <p className="text-ink-soft">Đang tải…</p> : null}
      {data && !data.posts.length ? <p className="text-ink-soft">Không có bài nào.</p> : null}
      <ul className="flex flex-col gap-4">
        {data?.posts.map((p) => (
          <li key={p.id}>
            <Item post={p} onAct={act} onRemove={remove} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Item({
  post,
  onAct,
  onRemove,
}: {
  post: FullPost;
  onAct: (p: FullPost, s: PostStatus, answer?: string) => Promise<void>;
  onRemove: (p: FullPost) => Promise<void>;
}) {
  const [answer, setAnswer] = useState(post.answer);
  const question = post.kind === "question";
  return (
    <div className={card}>
      <p className="text-sm text-ink-soft">
        {question ? "Câu hỏi" : (
          <>
            Cách nói khác cho{" "}
            <Link href={`/cau/${post.phrase_id}`} className="text-accent hover:underline">
              {post.phrase_id}
            </Link>
          </>
        )}{" "}
        · {post.email ?? `#${post.user_id}`} · {ago(post.created_at)}
      </p>
      <p className={`mt-2 text-lg text-pretty ${question ? "" : "en"}`} lang={question ? "vi" : "en"}>
        {post.body}
      </p>
      {post.note ? <p className="text-ink-soft text-pretty">{post.note}</p> : null}
      {question ? (
        <label className="mt-3 block">
          <span className="text-sm font-medium">Câu trả lời (hiện công khai, dùng *chữ nghiêng* cho tiếng Anh)</span>
          <textarea value={answer} onChange={(e) => setAnswer(e.target.value)} rows={3} maxLength={1000} className={`${input} mt-1 py-3`} />
        </label>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {post.status !== "approved" || (question && answer !== post.answer) ? (
          <button type="button" className={primary} disabled={question && answer.trim().length < 2} onClick={() => onAct(post, "approved", question ? answer : undefined)}>
            {post.status === "approved" ? "Lưu câu trả lời" : "Duyệt và đăng"}
          </button>
        ) : null}
        {post.status !== "rejected" ? (
          <button type="button" className={secondary} onClick={() => onAct(post, "rejected", question ? answer : undefined)}>
            Từ chối
          </button>
        ) : null}
        {post.status !== "pending" ? (
          <button type="button" className={secondary} onClick={() => onAct(post, "pending")}>
            Đưa về chờ duyệt
          </button>
        ) : null}
        <button type="button" className={secondary} onClick={() => onRemove(post)}>
          Xóa
        </button>
      </div>
    </div>
  );
}
