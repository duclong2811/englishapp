import { SavedDeckPage } from "@/components/saved-decks";

export default async function Page({ params }: PageProps<"/flashcards/saved/[deck]">) {
  return <SavedDeckPage id={(await params).deck} lang="en" />;
}
