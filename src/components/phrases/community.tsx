"use client";

import { useEffect, useState } from "react";
import { Explain } from "@/components/grammar/rich-text";
import type { PublicPost } from "@/lib/phrases/posts";

function usePosts(query: string) {
  const [posts, setPosts] = useState<PublicPost[] | null>(null);
  const [enabled, setEnabled] = useState(true);
  useEffect(() => {
    let live = true;
    fetch(`/api/phrases/posts${query}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { enabled: false, posts: [] }))
      .catch(() => ({ enabled: false, posts: [] }))
      .then((d: { enabled: boolean; posts: PublicPost[] }) => {
        if (!live) return;
        setEnabled(d.enabled);
        setPosts(d.posts);
      });
    return () => {
      live = false;
    };
  }, [query]);
  return { posts, enabled };
}

/** On the Tra câu page: questions learners asked, with the editors' answers. */
export function AnsweredQuestions() {
  const { posts, enabled } = usePosts("");
  if (!enabled) return null;
  return (
    <section aria-labelledby="qa" className="mt-10">
      <h2 id="qa" className="text-xl font-semibold">
        Hỏi đáp
      </h2>
      <p className="mt-1 text-sm text-ink-soft">Câu người học hỏi, Ban biên soạn trả lời.</p>
      {posts?.length ? (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {posts.map((p) => (
            <li key={p.id} className="rounded-xl border border-line bg-sheet p-4">
              <p className="font-semibold text-pretty">«{p.body}» nói thế nào?</p>
              {p.note ? <p className="text-sm text-ink-soft text-pretty">{p.note}</p> : null}
              <p className="mt-2 text-pretty">
                <Explain text={p.answer} />
              </p>
            </li>
          ))}
        </ul>
      ) : posts ? (
        <p className="mt-3 text-ink-soft">Chưa có câu hỏi nào được trả lời. Tìm một câu ở trên; nếu chưa có, bấm «Hỏi câu này».</p>
      ) : null}
    </section>
  );
}
