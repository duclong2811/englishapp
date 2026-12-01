"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { activeDecks, cardKey, type SavedCard } from "@/lib/saved-decks";
import { savedStore, useSaved } from "@/lib/saved-store";
import type { LangCode } from "@/lib/langs";

const button = "min-h-11 rounded-xl px-3 font-medium hover:bg-paper hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

export function SaveButton({ card, lang = "en" }: { card: SavedCard; lang?: LangCode }) {
  const state = useSaved(lang);
  const store = savedStore(lang);
  const decks = activeDecks(state);
  const key = cardKey(card);
  const selected = decks.filter((deck) => deck.items[key] && !deck.items[key].removed);
  const saved = selected.length > 0;
  const [notice, setNotice] = useState<{ key: string; text: string }>();
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const heading = useId();
  const nameId = useId();

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(undefined), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function toggle() {
    setError("");
    const target = decks.find((deck) => deck.id === store.recentDeck()) ?? decks[0];
    const failure = saved ? store.removeEverywhere(key) : store.toggleItem(target.id, key, card);
    if (failure) setError(failure);
    else setNotice({ key, text: saved ? "Đã bỏ lưu thẻ." : `Đã lưu vào “${target.name}”` });
  }

  function openPicker() {
    const panel = dialog.current;
    if (!panel) return;
    setError("");
    const rect = anchor.current?.getBoundingClientRect();
    if (rect) {
      panel.style.setProperty("--picker-left", `${Math.max(12, Math.min(rect.left, innerWidth - 348))}px`);
      panel.style.setProperty("--picker-top", `${Math.max(12, Math.min(rect.bottom + 6, innerHeight - Math.min(innerHeight * .68, 530) - 12))}px`);
    }
    panel.showModal();
  }

  function pick(id: string) {
    const error = store.toggleItem(id, key, card);
    setError(error ?? "");
    if (!error && !selected.some((deck) => deck.id === id)) store.recentDeck(id);
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const result = store.createDeck(String(new FormData(form).get("name") ?? ""), card);
    if (!result.id) {
      setError(result.error ?? "");
      return;
    }
    store.recentDeck(result.id);
    setError("");
    form.reset();
  }

  return (
    <div ref={anchor} className="relative flex min-w-0 flex-wrap items-center gap-x-2">
      <button type="button" onClick={toggle} aria-pressed={saved} aria-label={saved ? "Đã lưu" : "Lưu vào bộ thẻ"} className={`${button} min-w-11 border border-line bg-sheet ${saved ? "text-accent" : "text-ink"}`}>
        <span aria-hidden="true" className="mr-1 text-lg">★</span>{saved ? "Đã lưu" : "Lưu"}
      </button>
      {saved ? <button type="button" aria-haspopup="dialog" onClick={openPicker} className={`${button} text-accent`}>Đổi bộ</button> : null}
      <span role="status" aria-live="polite" aria-atomic="true" className="pointer-events-none absolute top-full left-0 z-10 mt-1 w-max max-w-[min(16rem,65vw)] break-words rounded-lg border border-line bg-sheet px-3 py-2 text-sm text-ink shadow-sm empty:sr-only">
        {notice?.key === key ? notice.text : ""}
      </span>
      <p role="status" className="basis-full text-mistake empty:hidden">{error}</p>
      <dialog
        ref={dialog}
        aria-labelledby={heading}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[68dvh] w-full max-w-none overflow-auto overscroll-contain rounded-t-2xl border border-line bg-sheet p-0 text-ink backdrop:bg-ink/35 lg:right-auto lg:bottom-auto lg:left-[var(--picker-left)] lg:top-[var(--picker-top)] lg:w-[336px] lg:rounded-2xl lg:shadow-xl lg:backdrop:bg-transparent"
      >
        <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <div className="flex items-center justify-between gap-2">
            <h2 id={heading} className="text-lg font-semibold">Lưu vào bộ thẻ</h2>
            <button type="button" className={button} onClick={() => dialog.current?.close()}>Đóng</button>
          </div>
          <fieldset className="divide-y divide-line">
            <legend className="sr-only">Chọn bộ thẻ</legend>
            {decks.map((deck) => (
              <label key={deck.id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-paper focus-within:outline-2 focus-within:outline-accent">
                <input type="checkbox" checked={selected.some((active) => active.id === deck.id)} onChange={() => pick(deck.id)} className="size-5 shrink-0 accent-accent" />
                <span className="min-w-0 break-words">{deck.name}</span>
              </label>
            ))}
          </fieldset>
          <form onSubmit={create} className="mt-3 border-t border-line pt-3">
            <label htmlFor={nameId} className="font-medium">Tên bộ mới</label>
            <div className="mt-1 flex gap-2">
              <input id={nameId} name="name" required maxLength={40} autoComplete="off" placeholder="Từ hay quên…" className="min-h-11 min-w-0 flex-1 rounded-lg border border-line bg-paper px-2 text-base focus-visible:outline-2 focus-visible:outline-accent" />
              <button type="submit" className={`${button} bg-accent text-accent-ink hover:bg-accent hover:text-accent-ink hover:opacity-90`}>Tạo bộ</button>
            </div>
          </form>
          <p role="status" className="mt-2 text-mistake empty:hidden">{error}</p>
        </div>
      </dialog>
    </div>
  );
}
