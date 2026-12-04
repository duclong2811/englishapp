"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ago } from "@/components/account/admin-format";
import { postJson, signedIn, useViewer } from "@/lib/account/viewer";
import { COMMENT_MAX, TRUSTED_AFTER, type PublicComment } from "@/lib/phrases/comments";

const linkButton =
  "inline-flex min-h-11 items-center px-1 text-sm font-medium text-ink-soft underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent";

/** Comments and replies under a phrase. New learners' comments wait for review and are shown only to them until then. */
export function PhraseComments({ phraseId }: { phraseId: string }) {
  const viewer = useViewer();
  const [state, setState] = useState<{ enabled: boolean; comments: PublicComment[] } | null>(null);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const me = signedIn(viewer) ? viewer.user.id : null;

  useEffect(() => {
    let live = true;
    fetch(`/api/phrases/comments?phrase=${encodeURIComponent(phraseId)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { enabled: false, comments: [] }))
      .catch(() => ({ enabled: false, comments: [] }))
      .then((d) => live && setState(d));
    return () => {
      live = false;
    };
  }, [phraseId, me]);

  if (!state?.enabled || viewer?.kind === "open") return null;
  const comments = state.comments;
  const top = comments.filter((c) => c.parent_id === null);
  const add = (c: PublicComment) => {
    setState({ ...state, comments: [...comments, c] });
    setReplyTo(null);
  };
  const drop = (id: number) => setState({ ...state, comments: comments.filter((c) => c.id !== id && c.parent_id !== id) });

  return (
    <section aria-labelledby="comments" className="mt-10">
      <h2 id="comments" className="text-xl font-semibold">
        Bình luận{top.length ? ` (${comments.filter((c) => c.status === "approved").length})` : ""}
      </h2>
      <p className="mt-1 text-sm text-ink-soft text-pretty">
        Hỏi thêm về câu này, góp cách nói khác, hoặc kể bạn đã dùng nó thế nào. Bình luận đầu tiên của bạn sẽ hiện sau khi Ban biên soạn duyệt.
      </p>
      <div className="mt-4">
        <CommentForm phraseId={phraseId} onPosted={add} />
      </div>
      {top.length ? (
        <ul className="mt-6 flex flex-col gap-5">
          {top.map((c) => (
            <li key={c.id}>
              <CommentView comment={c} canReply={Boolean(me) && c.status === "approved"} onReply={() => setReplyTo(replyTo === c.id ? null : c.id)} onDeleted={drop} />
              {comments.some((r) => r.parent_id === c.id) || replyTo === c.id ? (
                <ul className="mt-3 ml-4 flex flex-col gap-3 border-l-2 border-line pl-4 sm:ml-6">
                  {comments
                    .filter((r) => r.parent_id === c.id)
                    .map((r) => (
                      <li key={r.id}>
                        <CommentView comment={r} onDeleted={drop} />
                      </li>
                    ))}
                  {replyTo === c.id ? (
                    <li>
                      <CommentForm phraseId={phraseId} parentId={c.id} onPosted={add} onCancel={() => setReplyTo(null)} />
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-ink-soft">Chưa có bình luận nào.</p>
      )}
    </section>
  );
}

function CommentView({
  comment: c,
  canReply = false,
  onReply,
  onDeleted,
}: {
  comment: PublicComment;
  canReply?: boolean;
  onReply?: () => void;
  onDeleted: (id: number) => void;
}) {
  const viewer = useViewer();
  const [reported, setReported] = useState(false);

  async function report() {
    if (!window.confirm("Báo cáo bình luận này? Nó sẽ bị ẩn cho đến khi Ban biên soạn xem lại.")) return;
    await postJson(`/api/phrases/comments/${c.id}`, {});
    setReported(true);
  }
  async function remove() {
    if (!window.confirm("Xóa bình luận của bạn?")) return;
    const res = await fetch(`/api/phrases/comments/${c.id}`, { method: "DELETE" });
    if (res.ok) onDeleted(c.id);
  }

  if (reported) return <p className="text-sm text-ink-soft">Đã báo cáo. Cảm ơn bạn, bình luận đã được ẩn để Ban biên soạn xem lại.</p>;
  return (
    <article aria-label={`Bình luận của ${c.name}`} className={c.status === "approved" ? "" : "rounded-xl border border-dashed border-line px-3 py-2"}>
      <p className="flex flex-wrap items-center gap-x-2 text-sm">
        {c.editor ? (
          <span className="rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent">{c.name}</span>
        ) : (
          <span className="font-semibold">{c.name}</span>
        )}
        <span className="text-ink-soft">
          <time dateTime={c.created_at}>{ago(c.created_at)}</time>
        </span>
      </p>
      {c.status !== "approved" ? (
        <p className="mt-1 text-sm font-medium text-ink-soft">
          {c.status === "pending" ? "Đang chờ duyệt, chỉ bạn thấy." : "Đang được Ban biên soạn xem lại, chỉ bạn thấy."}
        </p>
      ) : null}
      <p className="mt-1 whitespace-pre-line break-words text-pretty">{c.body}</p>
      <p className="flex flex-wrap gap-x-3">
        {canReply && onReply ? (
          <button type="button" className={linkButton} onClick={onReply}>
            Trả lời
          </button>
        ) : null}
        {c.mine ? (
          <button type="button" className={linkButton} onClick={remove}>
            Xóa
          </button>
        ) : signedIn(viewer) && c.status === "approved" && !c.editor ? (
          <button type="button" className={linkButton} onClick={report}>
            Báo cáo
          </button>
        ) : null}
      </p>
    </article>
  );
}

function CommentForm({
  phraseId,
  parentId,
  onPosted,
  onCancel,
}: {
  phraseId: string;
  parentId?: number;
  onPosted: (c: PublicComment) => void;
  onCancel?: () => void;
}) {
  const viewer = useViewer();
  const id = useId();
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ error?: string; info?: string }>({});

  if (viewer === null) return null;
  if (!signedIn(viewer)) {
    return (
      <p className="rounded-xl border border-line bg-sheet px-4 py-3 text-pretty">
        <Link href={`/login?next=${encodeURIComponent(`/cau/${phraseId}`)}`} className="font-semibold text-accent underline-offset-4 hover:underline">
          Đăng nhập
        </Link>{" "}
        để bình luận.
      </p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg({});
    const { ok, data } = await postJson<{ comment: PublicComment }>("/api/phrases/comments", { phraseId, parentId, body });
    setBusy(false);
    if (!ok) return setMsg({ error: data.error ?? "Chưa gửi được, bạn thử lại nhé." });
    setBody("");
    onPosted(data.comment);
    if (data.comment.status === "pending") {
      setMsg({ info: `Đã gửi. Bình luận sẽ hiện với mọi người sau khi được duyệt. Sau ${TRUSTED_AFTER} bình luận được duyệt, bình luận của bạn sẽ hiện ngay.` });
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={id} className={parentId ? "sr-only" : "font-medium"}>
        {parentId ? "Trả lời" : "Viết bình luận"}
      </label>
      <textarea
        id={id}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        minLength={2}
        maxLength={COMMENT_MAX}
        rows={parentId ? 2 : 3}
        placeholder={parentId ? "Viết câu trả lời…" : "Ví dụ: Nói với sếp thì dùng câu nào lịch sự hơn?"}
        className="block w-full rounded-xl border border-line bg-sheet px-4 py-3 text-base text-ink placeholder:text-ink-soft/70 focus-visible:border-accent focus-visible:outline-2 focus-visible:outline-accent"
      />
      <p className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy || body.trim().length < 2}
          className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-accent-ink hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {busy ? "Đang gửi…" : parentId ? "Gửi trả lời" : "Gửi bình luận"}
        </button>
        {onCancel ? (
          <button type="button" className={linkButton} onClick={onCancel}>
            Hủy
          </button>
        ) : null}
        <span className="ml-auto text-sm text-ink-soft" aria-hidden="true">
          {body.length}/{COMMENT_MAX}
        </span>
      </p>
      {msg.error ? (
        <p role="alert" className="text-mistake">
          {msg.error}
        </p>
      ) : null}
      {msg.info ? (
        <p role="status" className="rounded-xl bg-correct/10 px-4 py-3 text-pretty">
          {msg.info}
        </p>
      ) : null}
    </form>
  );
}
