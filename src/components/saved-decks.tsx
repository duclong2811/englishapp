"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { Explain, plain } from "@/components/grammar/rich-text";
import { Flashcards } from "@/components/flashcards";
import { StudyLangProvider, useStudyLang } from "@/components/study-lang";
import { activeDecks, activeItems, cardKey, DEFAULT_DECK, type SavedCard } from "@/lib/saved-decks";
import { savedStore, useSaved } from "@/lib/saved-store";
import type { LangCode } from "@/lib/langs";

const control = "inline-flex min-h-11 items-center justify-center rounded-xl border border-line px-3 font-medium hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const primary = "inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-4 font-semibold text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const inputStyle = "min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 text-base focus-visible:outline-2 focus-visible:outline-accent";

const overviewHref = (lang: LangCode) => lang === "ko" ? "/ko/vocabulary#saved-decks" : "/flashcards#saved-decks";
const deckHref = (lang: LangCode, id: string) => `${lang === "ko" ? "/ko" : ""}/flashcards/saved/${encodeURIComponent(id)}`;

export function SavedDecks({ lang = "en" }: { lang?: LangCode }) {
  const decks = activeDecks(useSaved(lang));
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const inputId = useId();

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = savedStore(lang).createDeck(String(new FormData(form).get("name") ?? ""));
    setError(result.error ?? "");
    if (result.id) setCreating(false);
  }

  return (
    <section id="saved-decks" aria-labelledby="saved-decks-heading" className="mb-8 scroll-mt-20">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="saved-decks-heading" className="text-2xl font-semibold tracking-tight text-balance">Bộ thẻ của tôi</h2>
        <button type="button" className={control} aria-expanded={creating} onClick={() => { setCreating(!creating); setError(""); }}>
          {creating ? "Hủy tạo bộ" : "Tạo bộ mới"}
        </button>
      </div>
      {creating ? (
        <form onSubmit={create} className="mt-3 max-w-xl rounded-xl border border-line bg-sheet p-4">
          <label htmlFor={inputId} className="font-medium">Tên bộ mới</label>
          <div className="mt-1 flex gap-2">
            <input id={inputId} name="name" autoComplete="off" className={inputStyle} placeholder="Từ hay quên…" required maxLength={40} />
            <button type="submit" className={primary}>Tạo bộ</button>
          </div>
          <p role="status" className="mt-2 text-mistake empty:hidden">{error}</p>
        </form>
      ) : null}
      {!decks.some((deck) => activeItems(deck).length) && (
        <p className="mt-2 text-ink-soft">Bấm ★ trên từ hoặc quy tắc để lưu vào đây.</p>
      )}
      <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {decks.map((deck) => (
          <li key={deck.id} className="min-w-0">
            <Link href={deckHref(lang, deck.id)} className="flex h-full min-h-16 flex-col justify-center rounded-xl border border-line bg-sheet px-3 py-2 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4">
              <span className="break-words font-semibold">{deck.name}</span>
              <span className="text-ink-soft tabular-nums">{activeItems(deck).length} thẻ</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CardLabel({ card }: { card: SavedCard }) {
  const L = useStudyLang();
  if (card.kind === "rule") {
    return (
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium">{card.cue}</p>
        <p className="truncate text-ink-soft"><Explain text={card.rule} /></p>
      </div>
    );
  }
  const text = card.kind === "ko-word" ? card.word : card.kind === "word" ? card.headword : card.right;
  const meaning = card.kind === "ko-word" ? card.meanings.map((item) => item.vi).join(", ") : card.kind === "word" ? card.meaning : null;
  return (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      {card.kind === "mistake" ? (
        <p lang={L.lang} className={`${L.cls} min-w-0 truncate text-lg`}>
          <span className="text-mistake line-through">{plain(card.wrong)}</span>
          {" → "}
          <span className="text-correct">{plain(card.right)}</span>
        </p>
      ) : (
        <div className="min-w-0">
          <p lang={L.lang} className={`${L.cls} break-words text-lg`}>{text}</p>
          <p className="truncate text-ink-soft">{meaning}</p>
        </div>
      )}
      <L.Speak text={plain(text)} compact />
    </div>
  );
}

export function SavedDeckPage({ id, lang }: { id: string; lang: LangCode }) {
  const state = useSaved(lang);
  const store = savedStore(lang);
  const deck = Object.hasOwn(state.decks, id) ? state.decks[id] : undefined;
  const cards = deck && !deck.deleted ? activeItems(deck).map((item) => item.card) : [];
  const [review, setReview] = useState<SavedCard[]>();
  const [renaming, setRenaming] = useState(false);
  const [removed, setRemoved] = useState<SavedCard>();
  const [error, setError] = useState("");
  const confirm = useRef<HTMLDialogElement>(null);
  const nameId = useId();
  const confirmId = useId();
  const back = overviewHref(lang);

  function rename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const failure = store.renameDeck(id, String(new FormData(event.currentTarget).get("name") ?? ""));
    setError(failure ?? "");
    if (!failure) setRenaming(false);
  }

  return (
    <StudyLangProvider lang={lang}>
      <div className="mx-auto max-w-[42rem]">
        <Link href={back} className="back-link">← Bộ thẻ của tôi</Link>
        {!deck || deck.deleted ? (
          <div className="mt-4 rounded-2xl border border-line bg-sheet p-5">
            <h1 className="text-2xl font-semibold text-balance">Không tìm thấy bộ thẻ</h1>
            <p className="mt-2 text-ink-soft">Bạn có thể mở một bộ khác hoặc tạo bộ mới.</p>
          </div>
        ) : review ? (
          <>
            <button type="button" className={`${control} my-3`} onClick={() => setReview(undefined)}>Về danh sách thẻ</button>
            <Flashcards cards={review} title={deck.name} back={{ href: back, label: "Bộ thẻ của tôi" }} autoStart />
          </>
        ) : (
          <>
            <header className="oli mt-3 rounded-2xl border border-line p-5 sm:p-7">
              <h1 className="break-words text-3xl font-semibold tracking-tight text-balance">{deck.name}</h1>
              <p className="mt-1 text-ink-soft tabular-nums">{cards.length} thẻ</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {cards.length ? <button type="button" className={primary} onClick={() => setReview(cards)}>Ôn bộ này</button> : null}
                <button type="button" className={`${control} bg-sheet`} aria-expanded={renaming} onClick={() => { setRenaming(!renaming); setError(""); }}>{renaming ? "Hủy đổi tên" : "Đổi tên"}</button>
                {id !== DEFAULT_DECK ? <button type="button" className={`${control} bg-sheet`} aria-haspopup="dialog" onClick={() => confirm.current?.showModal()}>Xóa bộ</button> : null}
              </div>
            </header>
            {renaming ? (
              <form onSubmit={rename} className="mt-4 rounded-xl border border-line bg-sheet p-4">
                <label htmlFor={nameId} className="font-medium">Tên bộ</label>
                <div className="mt-1 flex gap-2">
                  <input id={nameId} name="name" autoComplete="off" className={inputStyle} defaultValue={deck.name} required maxLength={40} />
                  <button type="submit" className={primary}>Lưu tên</button>
                </div>
              </form>
            ) : null}
            <p role="status" className="mt-2 text-mistake empty:hidden">{error}</p>
            {removed ? (
              <div className="mt-3 flex flex-wrap items-center gap-2"><span role="status">Đã bỏ lưu thẻ.</span><button type="button" className={control} onClick={() => {
                const key = cardKey(removed);
                const item = store.getSnapshot().decks[id]?.items[key];
                const failure = item && !item.removed ? null : store.toggleItem(id, key, removed);
                setError(failure ?? "");
                if (!failure) setRemoved(undefined);
              }}>Hoàn tác</button></div>
            ) : null}
            {cards.length ? (
              <section className="mt-6" aria-labelledby="saved-card-list">
                <h2 id="saved-card-list" className="text-xl font-semibold">Thẻ trong bộ</h2>
                <ul className="mt-2 divide-y divide-line rounded-xl border border-line bg-sheet">
                  {cards.map((card) => (
                    <li key={cardKey(card)} className="flex min-h-14 items-center justify-between gap-2 px-3 py-1 [content-visibility:auto] [contain-intrinsic-block-size:auto_3.5rem]">
                      <CardLabel card={card} />
                      <button type="button" className={`${control} shrink-0`} onClick={() => {
                        const failure = store.toggleItem(id, cardKey(card), card);
                        setError(failure ?? "");
                        if (!failure) setRemoved(card);
                      }}>Bỏ lưu</button>
                    </li>
                  ))}
                </ul>
              </section>
            ) : <p className="mt-5 text-ink-soft">Bộ này chưa có thẻ. Bấm ★ trên từ hoặc quy tắc để lưu.</p>}
            <dialog ref={confirm} aria-labelledby={confirmId} className="m-auto w-[min(calc(100%-2rem),26rem)] rounded-2xl border border-line bg-sheet p-5 text-ink backdrop:bg-ink/35">
              <h2 id={confirmId} className="break-words text-lg font-semibold">Xóa bộ {deck.name}?</h2>
              <p className="mt-2 text-ink-soft">Bộ và các thẻ trong bộ sẽ bị xóa khỏi danh sách của bạn.</p>
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button type="button" className={control} onClick={() => confirm.current?.close()}>Giữ bộ</button>
                <button type="button" className={primary} onClick={() => {
                  const failure = store.deleteDeck(id);
                  confirm.current?.close();
                  setError(failure ?? "");
                }}>Xóa bộ</button>
              </div>
            </dialog>
          </>
        )}
      </div>
    </StudyLangProvider>
  );
}
