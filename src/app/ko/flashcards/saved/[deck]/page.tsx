import { SavedDeckPage } from "@/components/saved-decks";

export default async function Page({ params }: PageProps<"/ko/flashcards/saved/[deck]">) {
  return <SavedDeckPage id={(await params).deck} lang="ko" />;
}
