"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { input, primary } from "@/components/account/ui";
import { postJson, signedIn, useViewer } from "@/lib/account/viewer";

type Props =
  | { kind: "question"; initial?: string; next: string }
  | { kind: "suggestion"; phraseId: string; next: string };

/** Sends a question or another way to say a phrase; both wait for review before anyone sees them. */
export function PostForm(props: Props) {
  const viewer = useViewer();
  const id = useId();
  const [body, setBody] = useState(props.kind === "question" ? (props.initial ?? "") : "");
  const [note, setNote] = useState("");
  const [state, setState] = useState<{ busy?: boolean; sent?: boolean; error?: string }>({});

  if (viewer === null) return <p className="text-sm text-ink-soft">Đang tải…</p>;
  if (viewer.kind === "open") return <p className="text-sm text-ink-soft">Trang web chưa bật tài khoản nên chưa gửi được.</p>;
  if (!signedIn(viewer)) {
    return (
      <p className="text-pretty">
        <Link href={`/login?next=${encodeURIComponent(props.next)}`} className="font-semibold text-accent underline-offset-4 hover:underline">
          Đăng nhập
        </Link>{" "}
        để gửi. Ban biên soạn đọc từng câu trước khi đăng.
      </p>
    );
  }
  if (state.sent) {
    return (
      <p role="status" className="rounded-xl bg-correct/10 px-4 py-3 text-pretty">
        Đã gửi. {props.kind === "question" ? "Câu trả lời sẽ hiện ở mục Hỏi đáp" : "Cách nói của bạn sẽ hiện dưới câu này"} sau khi Ban biên soạn duyệt.{" "}
        <button type="button" className="font-semibold text-accent underline-offset-4 hover:underline" onClick={() => setState({})}>
          Gửi câu khác
        </button>
      </p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState({ busy: true });
    const payload = props.kind === "question" ? { kind: "question", body, note } : { kind: "suggestion", phraseId: props.phraseId, body, note };
    const { ok, data } = await postJson("/api/phrases/posts", payload);
    if (ok) {
      setBody("");
      setNote("");
      setState({ sent: true });
    } else setState({ error: data.error ?? "Chưa gửi được, bạn thử lại nhé." });
  }

  const question = props.kind === "question";
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <label htmlFor={`${id}-body`} className="font-medium">
        {question ? "Bạn muốn nói câu gì?" : "Cách nói khác bằng tiếng Anh"}
      </label>
      <input
        id={`${id}-body`}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        required
        minLength={2}
        maxLength={question ? 200 : 160}
        autoComplete="off"
        lang={question ? "vi" : "en"}
        placeholder={question ? "Ví dụ: Cạn ly nào!" : "Ví dụ: Hey, how's life?"}
        className={input}
      />
      <label htmlFor={`${id}-note`} className="font-medium">
        {question ? "Nói với ai, ở đâu? (không bắt buộc)" : "Dùng khi nào? (không bắt buộc)"}
      </label>
      <input
        id={`${id}-note`}
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={300}
        autoComplete="off"
        placeholder={question ? "Ví dụ: Khi ăn liên hoan với đồng nghiệp người Mỹ" : "Ví dụ: Thân mật, với bạn bè"}
        className={input}
      />
      {state.error ? (
        <p role="alert" className="text-mistake">
          {state.error}
        </p>
      ) : null}
      <div>
        <button type="submit" disabled={state.busy || body.trim().length < 2} className={primary}>
          {state.busy ? "Đang gửi…" : question ? "Gửi câu hỏi" : "Gửi cách nói"}
        </button>
      </div>
    </form>
  );
}
