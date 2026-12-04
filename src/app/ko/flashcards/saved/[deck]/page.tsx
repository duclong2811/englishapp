import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import { SavedDeckPage } from "@/components/saved-decks";

export const metadata: Metadata = { title: "Bộ thẻ của tôi", robots: NOINDEX };

export default async function Page({ params }: PageProps<"/ko/flashcards/saved/[deck]">) {
  return <SavedDeckPage id={(await params).deck} lang="ko" />;
}
