"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { postJson } from "@/lib/account/viewer";
import type { AdminComment, CommentStatus } from "@/lib/phrases/comments";
import { ago } from "./admin-format";
import { card, primary, secondary } from "./ui";

const TABS: { id: CommentStatus; label: string }[] = [
  { id: "pending", label: "Chờ duyệt" },
  { id: "reported", label: "Bị báo cáo" },
  { id: "approved", label: "Đang hiện" },
  { id: "hidden", label: "Đã ẩn" },
];

/** Moderation queue for Tra câu comments. */
export function CommentQueue() {
  const [tab, setTab] = useState<CommentStatus>("pending");
  const [data, setData] = useState<{ comments: AdminComment[]; counts: Partial<Record<CommentStatus, number>> } | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      fetch(`/api/admin/phrase-comments?status=${tab}`, { cache: "no-store" }).then(async (r) => {
        if (r.ok) setData(await r.json());
        else setError("Không tải được danh sách.");
      }),
    [tab],
  );
  useEffect(() => {
    void fetch(`/api/admin/phrase-comments?status=${tab}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => (d ? setData(d) : setError("Không tải được danh sách.")));
  }, [tab]);

  async function act(c: AdminComment, status: "approved" | "hidden") {
    setError("");
    const { ok, data: d } = await postJson(`/api/admin/phrase-comments/${c.id}`, { status }, "PATCH");
    if (ok) await load();
    else setError(d.error ?? "Chưa lưu được.");
  }
  async function remove(c: AdminComment) {
    if (!window.confirm("Xóa hẳn bình luận này và các trả lời của nó?")) return;
    await fetch(`/api/admin/phrase-comments/${c.id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-ink-soft text-pretty">
        Người mới cần được duyệt 3 bình luận, sau đó bình luận của họ hiện ngay. Bình luận bị báo cáo tự ẩn cho đến khi bạn xem. Muốn khóa người spam, mở trang người dùng và bấm Khóa.
      </p>
      <div role="group" aria-label="Trạng thái bình luận" className="flex flex-wrap gap-2">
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
            {data?.counts[t.id] ? ` (${data.counts[t.id]})` : ""}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-mistake">
          {error}
        </p>
      ) : null}
      {!data ? <p className="text-ink-soft">Đang tải…</p> : null}
      {data && !data.comments.length ? <p className="text-ink-soft">Không có bình luận nào.</p> : null}
      <ul className="flex flex-col gap-4">
        {data?.comments.map((c) => (
          <li key={c.id} className={card}>
            <p className="text-sm text-ink-soft">
              <Link href={`/cau/${c.phrase_id}`} className="text-accent hover:underline">
                {c.phrase_id}
              </Link>
              {c.parent_id ? " · trả lời" : ""} ·{" "}
              <Link href={`/admin/users/${c.user_id}`} className="hover:underline">
                {c.email ?? `#${c.user_id}`}
              </Link>{" "}
              ({c.name}) · {ago(c.created_at)}
              {c.reports ? ` · ${c.reports} lượt báo cáo` : ""}
            </p>
            <p className="mt-2 whitespace-pre-line break-words text-pretty">{c.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {c.status !== "approved" ? (
                <button type="button" className={primary} onClick={() => act(c, "approved")}>
                  {c.status === "pending" ? "Duyệt" : "Cho hiện lại"}
                </button>
              ) : null}
              {c.status !== "hidden" ? (
                <button type="button" className={secondary} onClick={() => act(c, "hidden")}>
                  Ẩn
                </button>
              ) : null}
              <button type="button" className={secondary} onClick={() => remove(c)}>
                Xóa
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
