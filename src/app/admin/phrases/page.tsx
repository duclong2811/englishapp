import type { Metadata } from "next";
import Link from "next/link";
import { PhraseReview } from "@/components/account/phrase-review";

export const metadata: Metadata = { title: "Duyệt Tra câu", robots: { index: false } };

export default function PhraseReviewPage() {
  return (
    <>
      <Link href="/admin" className="back-link">
        Quản trị
      </Link>
      <h1 className="mb-2 mt-3 text-3xl font-semibold tracking-tight">Duyệt Tra câu</h1>
      <p className="mb-6 text-ink-soft text-pretty">
        Bình luận, câu hỏi và cách nói người học gửi. Câu hỏi hay thì báo Claude hoặc GPT đưa vào lô câu tiếp theo.
      </p>
      <PhraseReview />
    </>
  );
}
