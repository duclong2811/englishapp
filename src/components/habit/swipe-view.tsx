"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { KoSpeakButton, KoreanVoiceNote } from "@/components/ko/ko-speak";
import { SpeakButton } from "@/components/speak-button";
import { recordActivity } from "@/lib/habit/activity";
import { swipeAction, toSwipeCard, type SwipeAction, type SwipeCard, type SwipeTopic } from "@/lib/habit/swipe";
import { koSrs } from "@/lib/ko/srs";
import { storageKey, type LangCode } from "@/lib/langs";
import { activeDecks, activeItems } from "@/lib/saved-decks";
import { useSaved } from "@/lib/saved-store";
import * as srs from "@/lib/vocab/srs-store";

const primary = "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-3 font-semibold text-accent-ink hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary = "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-3 font-semibold hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const selectClass = "min-h-11 w-full rounded-xl border border-line bg-sheet px-3 focus-visible:outline-2 focus-visible:outline-accent";
const files = new Map<string, Promise<Map<string, SwipeCard>>>();
const noop = () => () => {};

function loadFile(file: string) {
  const pending = files.get(file);
  if (pending) return pending;
  const request = fetch(`/data/vocab/swipe-${file}.json`)
    .then(async (res) => {
      if (!res.ok) throw new Error("Vocabulary not available");
      const cards = await res.json() as SwipeCard[];
      return new Map(cards.map((card) => [card.id, card]));
    })
    .catch((error: unknown) => { files.delete(file); throw error; });
  files.set(file, request);
  return request;
}

function readSetting(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function writeSetting(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* Use the selection in memory. */ }
}

function playText(lang: LangCode, text: string) {
  return lang === "ko" ? <KoSpeakButton text={text} /> : <SpeakButton text={text} compact />;
}

type SwipeViewProps = { lang: LangCode; topics: SwipeTopic[]; words?: SwipeCard[]; extraFiles?: Record<string, string> };

export function SwipeView({ lang, topics, words, extraFiles }: SwipeViewProps) {
  const store = lang === "ko" ? koSrs : srs;
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const saved = useSaved(lang);
  const sourceKey = storageKey(lang, "swipe:source:v1");
  const topicKey = storageKey(lang, "swipe:topic:v1");
  const savedSource = useSyncExternalStore(noop, () => readSetting(sourceKey), () => null);
  const savedTopic = useSyncExternalStore(noop, () => readSetting(topicKey), () => null);
  const linkedWord = useSyncExternalStore(noop, () => new URLSearchParams(window.location.search).get("word"), () => null);
  const [selection, select] = useState<string | null>(null);
  const [topicSelection, selectTopic] = useState<string | null>(null);
  const decks = activeDecks(saved).map((deck) => ({
    ...deck,
    cards: activeItems(deck).flatMap(({ card }) => {
      const word = toSwipeCard(card);
      return word ? [word] : [];
    }),
  }));
  const [session, setSession] = useState<{ key: string; ids: string[] } | null>(null);
  const [position, setPosition] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [restart, setRestart] = useState(0);
  const [retry, setRetry] = useState(0);
  const [fetched, setFetched] = useState<{ file: string; cards: Map<string, SwipeCard> | null } | null>(null);
  const wordHeading = useRef<HTMLHeadingElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const byId = useMemo(() => new Map(words?.map((word) => [word.id, word])), [words]);
  const topicByWord = useMemo(() => new Map(topics.flatMap((topic) => topic.words.map((id) => [id, topic] as const))), [topics]);
  const notifiedWord = linkedWord && (byId.has(linkedWord) || topicByWord.has(linkedWord) || Object.hasOwn(extraFiles ?? {}, linkedWord))
    ? linkedWord : null;
  const practiced = state ? Object.keys(state.cards)
    .filter((id) => byId.has(id) || topicByWord.has(id) || Object.hasOwn(extraFiles ?? {}, id))
    .sort((a, b) => (state.cards[b].last_review ?? "").localeCompare(state.cards[a].last_review ?? "")) : [];
  const rawSource = selection ?? (notifiedWord ? "notification" : savedSource) ?? "topic";
  const deck = decks.find((deck) => rawSource === `deck:${deck.id}`);
  const source = deck || rawSource === "due" || rawSource === "recent" || (notifiedWord && rawSource === "notification") ? rawSource : "topic";
  const topic = topics.find((item) => item.id === (topicSelection ?? savedTopic))
    ?? topicByWord.get(practiced[0]) ?? topics[0];
  const sourceId = source === "topic" ? topic?.id : source === "notification" ? notifiedWord : source;
  const sessionKey = `${sourceId}:${restart}`;
  const queue = session?.key === sessionKey ? session.ids : null;
  if (queue === null && state) {
    const ids = deck ? deck.cards.map(({ id }) => id)
      : source === "notification" && notifiedWord ? [notifiedWord]
      : source === "due" ? srs.dueIds(state, practiced, new Date())
      : source === "recent" ? practiced.slice(0, 60)
      : topic?.words ?? [];
    setSession({ key: sessionKey, ids });
    setPosition(0);
    setRevealed(false);
  }
  const id = queue?.[position];
  const direct = id ? (deck ? deck.cards.find((card) => card.id === id) : byId.get(id)) : undefined;
  const file = id && !direct && lang === "en" ? topicByWord.get(id)?.file ?? extraFiles?.[id] : undefined;
  const card = direct ?? (file && fetched?.file === file && id ? fetched.cards?.get(id) : undefined);
  const failed = Boolean(file && fetched?.file === file && !card);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    void loadFile(file).then(
      (cards) => { if (!cancelled) setFetched({ file, cards }); },
      () => { if (!cancelled) setFetched({ file, cards: null }); },
    );
    return () => { cancelled = true; };
  }, [file, retry]);

  useEffect(() => {
    if (position > 0 && card) wordHeading.current?.focus({ preventScroll: true });
  }, [card, position]);

  function go(action: SwipeAction) {
    if (!card) return;
    if (action !== "next" && Object.hasOwn(store.getSnapshot().cards, card.id)) {
      store.recordResults([{ id: card.id, correct: action === "known" }], new Date());
    }
    recordActivity("swipe", 1);
    setRevealed(false);
    setPosition((value) => value + 1);
  }

  const advance = useRef(go);
  useEffect(() => { advance.current = go; });
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.repeat || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, select, textarea, a, [contenteditable], dialog")) return;
      if (event.key === " " && event.target instanceof HTMLElement && event.target.closest("button")) return;
      const actions: Record<string, SwipeAction> = { ArrowUp: "next", " ": "next", ArrowRight: "known", ArrowLeft: "unknown" };
      const action = actions[event.key];
      if (!action) return;
      event.preventDefault();
      advance.current(action);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function startPointer(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target instanceof Element && event.target.closest("button, a"))) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endPointer(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId) return;
    gesture.current = null;
    const action = swipeAction(event.clientX - start.x, event.clientY - start.y);
    if (action) go(action);
  }

  const exit = lang === "ko" ? "/ko/vocabulary" : "/vocabulary";
  const face = lang === "ko" ? "ko" : "en";
  return (
    <article data-swipe className="mx-auto flex min-h-[calc(100dvh-2rem)] max-w-[42rem] flex-col gap-4 lg:min-h-0">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Lướt từ</h1>
        <Link href={exit} className="back-link">Thoát</Link>
      </header>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <label className="min-w-0">
          <span className="mb-1 block text-sm text-ink-soft">Nguồn từ</span>
          <select className={selectClass} name="swipe-source" value={source} onChange={(event) => {
            const value = event.target.value;
            if (value !== "notification") writeSetting(sourceKey, value);
            select(value);
          }}>
            <option value="topic">Chủ đề đang học</option>
            <option value="due">Đến hạn ôn</option>
            <option value="recent">Đã học gần đây</option>
            {notifiedWord && <option value="notification">Từ trong thông báo</option>}
            <optgroup label="Bộ thẻ của tôi">{decks.map(({ id, name }) => <option key={id} value={`deck:${id}`}>{name}</option>)}</optgroup>
          </select>
        </label>
        {source === "topic" && (
          <label className="min-w-0">
            <span className="mb-1 block text-sm text-ink-soft">Chủ đề</span>
            <select className={selectClass} name="swipe-topic" value={topic?.id ?? ""} onChange={(event) => {
              writeSetting(topicKey, event.target.value);
              selectTopic(event.target.value);
            }}>
              {topics.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </label>
        )}
      </div>

      {card ? (
        <>
          <section className="oli flex flex-1 touch-none select-none flex-col justify-center rounded-2xl border border-line px-5 py-6 sm:px-8 lg:min-h-80"
            aria-labelledby="swipe-word" onPointerDown={startPointer} onPointerUp={endPointer} onPointerCancel={() => { gesture.current = null; }}>
            <p className="text-sm text-ink-soft tabular-nums">{position + 1}/{queue?.length} thẻ</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <h2 id="swipe-word" ref={wordHeading} tabIndex={-1} lang={lang} className={`${face} min-w-0 break-words text-5xl sm:text-6xl`}>{card.word}</h2>
              {playText(lang, card.word)}
            </div>
            {card.pronunciation && <p className="mt-2 text-lg text-ink-soft" translate="no">{lang === "ko" ? `[${card.pronunciation}]` : `/${card.pronunciation}/`}</p>}
            <div className="mt-4 min-h-12">
              {revealed ? <p role="status" className="py-2 text-xl font-medium">{card.meaning}</p>
                : <button type="button" onClick={() => setRevealed(true)} className={secondary}>Hiện nghĩa</button>}
            </div>
            {card.example && (
              <div className="mt-4 flex items-start gap-3 border-t border-line pt-4">
                <div className="min-w-0 flex-1">
                  <p lang={lang} className={`${face} text-xl text-pretty`}>{card.example.text}</p>
                  {revealed && <p className="mt-1 text-ink-soft">{card.example.vi}</p>}
                </div>
                {playText(lang, card.example.text)}
              </div>
            )}
          </section>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" className={secondary} onClick={() => go("unknown")}>Chưa nhớ</button>
            <button type="button" className={primary} onClick={() => go("next")}>Từ tiếp</button>
            <button type="button" className={secondary} onClick={() => go("known")}>Đã nhớ</button>
          </div>
          <p className="text-center text-xs text-ink-soft [@media(pointer:fine)]:hidden">Vuốt ↑ tiếp · ← chưa nhớ · → đã nhớ</p>
          <p className="hidden text-center text-xs text-ink-soft pointer-fine:block">↑ / Space tiếp · ← chưa nhớ · → đã nhớ</p>
          {lang === "ko" && <KoreanVoiceNote />}
        </>
      ) : failed ? (
        <section role="status" className="rounded-xl border border-line bg-sheet p-5">
          <p>Chưa tải được từ. Kiểm tra kết nối rồi thử lại.</p>
          <button type="button" className={`${secondary} mt-3`} onClick={() => { setFetched(null); setRetry((value) => value + 1); }}>Thử lại</button>
        </section>
      ) : queue === null || id ? (
        <p role="status" className="text-ink-soft">Đang tải thẻ…</p>
      ) : (
        <section role="status" className="rounded-2xl border border-line bg-sheet p-5">
          <h2 className="text-xl font-semibold">{queue.length ? "Đã lướt hết nguồn này" : "Nguồn này chưa có từ"}</h2>
          <p className="mt-2 text-ink-soft">{queue.length ? "Bạn có thể lướt lại hoặc chọn một nguồn khác." : "Chọn một chủ đề để bắt đầu lướt từ."}</p>
          {queue.length > 0 && <button type="button" className={`${secondary} mt-4`} onClick={() => setRestart((value) => value + 1)}>Lướt lại</button>}
        </section>
      )}
    </article>
  );
}
