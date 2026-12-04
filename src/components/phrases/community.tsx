"use client";

import { useEffect, useState } from "react";
import { Explain } from "@/components/grammar/rich-text";
import { SpeakButton } from "@/components/speak-button";
import type { PublicPost } from "@/lib/phrases/posts";
import { PostForm } from "./post-form";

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

/** On a phrase page: other ways to say it sent by learners (approved), and a form to add one. */
export function PhraseCommunity({ phraseId }: { phraseId: string }) {
  const { posts, enabled } = usePosts(`?phrase=${encodeURIComponent(phraseId)}`);
  if (!enabled) return null;
  return (
    <section aria-labelledby="community" className="mt-10">
      <h2 id="community" className="text-xl font-semibold">
        Người học góp thêm
      </h2>
      {posts?.length ? (
        <ul className="mt-3 flex flex-col gap-3">
          {posts.map((p) => (
            <li key={p.id} className="flex items-start gap-3 border-l-2 border-line pl-3">
              <span className="min-w-0 flex-1">
                <span className="en block text-lg text-pretty" lang="en">
                  {p.body}
                </span>
                {p.note ? <span className="block text-sm text-ink-soft text-pretty">{p.note}</span> : null}
              </span>
              <SpeakButton text={p.body} compact />
            </li>
          ))}
        </ul>
      ) : posts ? (
        <p className="mt-2 text-ink-soft">Chưa có. Bạn biết cách nói khác? Gửi để mọi người cùng học.</p>
      ) : null}
      <details className="mt-4 rounded-xl border border-line bg-sheet p-4">
        <summary className="min-h-11 cursor-pointer content-center font-semibold text-accent">Góp một cách nói khác</summary>
        <div className="mt-3">
          <PostForm kind="suggestion" phraseId={phraseId} next={`/cau/${phraseId}`} />
        </div>
      </details>
    </section>
  );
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
