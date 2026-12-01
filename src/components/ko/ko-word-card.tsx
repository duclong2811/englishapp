import { SaveButton } from "@/components/save-button";
import type { KoCard } from "@/lib/ko/vocab";
import { KoSpeakButton } from "./ko-speak";

/** The back of a word card: meaning, Hán Việt, example. */
export function KoWordDetails({ card }: { card: KoCard }) {
  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-0.5">
        {card.meanings.map((m) => (
          <li key={m.pos + m.vi} className="text-xl font-semibold text-pretty">
            {m.vi}
          </li>
        ))}
      </ul>
      {card.hanViet ? (
        <p className="text-ink-soft">
          Hán Việt: <span className="font-medium text-ink">{card.hanViet}</span>
          {card.hanja ? (
            <span lang="zh-Hant" translate="no" className="ml-2">
              {card.hanja}
            </span>
          ) : null}
        </p>
      ) : null}
      <p className="flex items-start gap-3 border-l-2 border-accent pl-3">
        <span className="min-w-0 flex-1">
          <span lang="ko" className="ko block text-lg text-pretty">
            {card.example.ko}
          </span>
          <span className="block text-ink-soft text-pretty">{card.example.vi}</span>
        </span>
        <KoSpeakButton text={card.example.ko} />
      </p>
      {card.note ? <p className="text-sm text-pretty">{card.note}</p> : null}
    </div>
  );
}

/** The front: the word, its spoken form and a speak button. */
export function KoWordFront({ card, size = "text-5xl", save = true }: { card: KoCard; size?: string; save?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span lang="ko" className={`ko ${size} font-medium`}>
        {card.word}
      </span>
      {card.spoken ? (
        <span lang="ko" className="ko text-xl text-ink-soft">
          [{card.spoken}]
        </span>
      ) : null}
      <KoSpeakButton text={card.word} label={`Nghe ${card.word}`} />
      {save ? <SaveButton key={card.id} lang="ko" card={{ ...card, kind: "ko-word" }} /> : null}
    </div>
  );
}
