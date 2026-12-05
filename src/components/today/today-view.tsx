"use client";

import Link from "next/link";
import { HabitPanel } from "@/components/habit/habit-panel";
import { useMemo, useState, useSyncExternalStore } from "react";
import { signedIn, useViewer } from "@/lib/account/viewer";
import type { LearningCatalog } from "@/lib/account/summary";
import { grammarScores } from "@/lib/grammar/progress";
import * as speakStore from "@/lib/speaking/progress";
import { testScores } from "@/lib/tests/progress";
import { buildPlan, minutesToday, roadmap, type Goal, type PlanItem, type TodayState } from "@/lib/today/plan";
import { prefsStore, type Prefs } from "@/lib/today/prefs";
import * as srs from "@/lib/vocab/srs-store";

const quiet =
  "inline-flex min-h-11 items-center rounded-md px-1 text-sm font-medium text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent";

const GOALS: { id: Goal; title: string; detail: string }[] = [
  { id: "level", title: "Học hết một cấp độ", detail: "Ngữ pháp và từ vựng theo lộ trình" },
  { id: "talk", title: "Giao tiếp hằng ngày", detail: "Ưu tiên nói và từ vựng" },
  { id: "exam", title: "Thi hoặc kiểm tra", detail: "Ưu tiên ngữ pháp và bài kiểm tra" },
];
const MINUTES = [15, 30, 45, 60];
const LEVEL_HINT: Record<string, string> = {
  A1: "Mới bắt đầu, biết vài từ",
  A2: "Biết câu đơn giản",
  B1: "Giao tiếp được việc quen thuộc",
  B2: "Đọc hiểu và nói khá tự tin",
  C1: "Dùng tốt trong công việc, học thuật",
  C2: "Gần như người bản xứ",
};

/** Everything stored on this device, as one state for the plan. */
function useTodayState(): TodayState | null {
  const vocab = useSyncExternalStore(srs.subscribe, srs.getSnapshot, srs.getServerSnapshot);
  const grammar = useSyncExternalStore(grammarScores.subscribe, grammarScores.getSnapshot, grammarScores.getServerSnapshot);
  const tests = useSyncExternalStore(testScores.subscribe, testScores.getSnapshot, testScores.getServerSnapshot);
  const speak = useSyncExternalStore(speakStore.subscribe, speakStore.getSnapshot, speakStore.getServerSnapshot);
  return useMemo(
    () => (vocab && grammar && tests && speak ? { cards: vocab.cards, newByDay: vocab.newByDay, grammar, tests, speak } : null),
    [vocab, grammar, tests, speak],
  );
}

export type DayPhrase = { id: string; vi: string; en: string };

export function TodayView({ catalog, phrases }: { catalog: LearningCatalog; phrases: DayPhrase[] }) {
  const viewer = useViewer();
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot, prefsStore.getServerSnapshot);
  const state = useTodayState();
  const [editing, setEditing] = useState(false);
  const now = new Date();

  const name = signedIn(viewer) ? viewer.user.name || viewer.user.email.split("@")[0] : null;
  const setup = prefs === null || editing;

  return (
    <div>
      <header className="mb-6">
        {/* Dates come from the device clock, so they render only in the browser. */}
        <p className="min-h-5 text-sm font-medium text-ink-soft first-letter:uppercase">
          {state ? now.toLocaleDateString("vi-VN", { weekday: "long", day: "numeric", month: "numeric" }) : ""}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {setup && !prefs ? "Chào bạn, mình bắt đầu nhé" : name ? `Chào ${name}, học tiếp nhé` : "Hôm nay học gì?"}
        </h1>
      </header>

      {prefs === undefined || !state ? (
        <p className="text-ink-soft">Đang tải…</p>
      ) : setup ? (
        <Onboarding
          levels={catalog.levels.map((l) => l.level)}
          initial={prefs}
          onDone={() => setEditing(false)}
          onCancel={prefs ? () => setEditing(false) : undefined}
        />
      ) : (
        <Dashboard catalog={catalog} state={state} prefs={prefs} now={now} phrases={phrases} onEdit={() => setEditing(true)} />
      )}
    </div>
  );
}

/** First visit (or "Đổi mục tiêu"): three questions, one per screen. Picking an answer moves on. */
function Onboarding({
  levels,
  initial,
  onDone,
  onCancel,
}: {
  levels: string[];
  initial: Prefs | null;
  onDone: () => void;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [level, setLevelChoice] = useState(initial?.level ?? "");
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? "level");
  const [minutes, setMinutes] = useState(initial?.minutes ?? 30);

  function finish(m: number) {
    prefsStore.save({ level, goal, minutes: m });
    onDone();
  }

  const option = (selected: boolean) =>
    `flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
      selected ? "border-accent bg-accent/10" : "border-line bg-sheet hover:border-accent"
    }`;
  const steps = ["Trình độ", "Mục tiêu", "Thời gian"];

  return (
    <section aria-labelledby="setup-heading" className="card oli-fade max-w-xl overflow-hidden p-5 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-ink-soft">
          Bước {step + 1}/3 · {steps[step]}
        </p>
        <ol className="flex gap-1.5" aria-hidden="true">
          {steps.map((s, i) => (
            <li key={s} className={`h-1.5 w-8 rounded-full ${i <= step ? "bg-accent" : "bg-line"}`} />
          ))}
        </ol>
      </div>

      {step === 0 ? (
        <fieldset className="mt-5">
          <legend id="setup-heading" className="text-2xl font-semibold tracking-tight">
            Bạn đang ở trình độ nào?
          </legend>
          <p className="mt-1 text-ink-soft">App chọn bài và từ vựng theo trình độ này. Đổi lúc nào cũng được.</p>
          <div className="mt-5 flex flex-col gap-2">
            {levels.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={level === l}
                onClick={() => {
                  setLevelChoice(l);
                  setStep(1);
                }}
                className={option(level === l)}
              >
                <span>
                  <span className="font-semibold" translate="no">{l}</span>
                  <span className="ml-2 text-ink-soft">{LEVEL_HINT[l] ?? ""}</span>
                </span>
                <span aria-hidden="true" className="text-ink-soft">→</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-soft">
            Chưa đọc được tiếng Anh?{" "}
            <Link href="/foundation" className="font-medium text-accent hover:underline">
              Bắt đầu từ số 0
            </Link>
            . Chưa chắc trình độ? Chọn A1 rồi làm{" "}
            <Link href="/tests/a1" className="font-medium text-accent hover:underline">
              Kiểm tra A1
            </Link>
            .
          </p>
        </fieldset>
      ) : step === 1 ? (
        <fieldset className="mt-5">
          <legend id="setup-heading" className="text-2xl font-semibold tracking-tight">
            Bạn học để làm gì?
          </legend>
          <p className="mt-1 text-ink-soft">Mục tiêu quyết định việc nào đứng trước trong kế hoạch mỗi ngày.</p>
          <div className="mt-5 flex flex-col gap-2">
            {GOALS.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={goal === g.id}
                onClick={() => {
                  setGoal(g.id);
                  setStep(2);
                }}
                className={option(goal === g.id)}
              >
                <span>
                  <span className="block font-semibold">{g.title}</span>
                  <span className="block text-sm text-ink-soft">{g.detail}</span>
                </span>
                <span aria-hidden="true" className="text-ink-soft">→</span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <fieldset className="mt-5">
          <legend id="setup-heading" className="text-2xl font-semibold tracking-tight">
            Mỗi ngày bạn học bao lâu?
          </legend>
          <p className="mt-1 text-ink-soft">Ít mà đều hơn nhiều mà bỏ dở. 15 phút là đủ để bắt đầu.</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            {MINUTES.map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={minutes === m}
                onClick={() => {
                  setMinutes(m);
                  finish(m);
                }}
                className={`${option(minutes === m)} justify-center`}
              >
                <span className="whitespace-nowrap font-semibold tabular-nums">{m} phút</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {step > 0 ? (
          <button type="button" onClick={() => setStep(step - 1)} className={quiet}>
            ← Quay lại
          </button>
        ) : null}
        {onCancel ? (
          <button type="button" onClick={onCancel} className={`${quiet} ml-auto`}>
            Hủy
          </button>
        ) : null}
      </div>
    </section>
  );
}

const KIND_ICON: Record<PlanItem["kind"], string> = {
  review: "M4 12a8 8 0 1 0 3-6.2M4 4v4h4",
  grammar: "M5 4h11l3 3v13H5zM9 10h6M9 14h4",
  words: "M4 7h10v13H4zM8 3h12v13",
  speak: "M9 3h6v11H9zM5 11a7 7 0 0 0 14 0M12 18v3",
  redo: "M20 12a8 8 0 1 1-3-6.2M20 4v4h-4",
  test: "M9 11l2 2 4-4M5 4h14v16H5z",
};

function Dashboard({
  catalog,
  state,
  prefs,
  now,
  phrases,
  onEdit,
}: {
  catalog: LearningCatalog;
  state: TodayState;
  prefs: Prefs;
  now: Date;
  phrases: DayPhrase[];
  onEdit: () => void;
}) {
  const plan = buildPlan(catalog, state, prefs, now);
  const map = roadmap(catalog, state, prefs.level);
  const spent = minutesToday(state, now);
  const next = plan.find((p) => !p.done);
  const doneCount = plan.filter((p) => p.done).length;
  const goal = GOALS.find((g) => g.id === prefs.goal);
  const lv = map.level.toLowerCase();
  const fresh = !Object.keys(state.grammar).length && !Object.keys(state.cards).length && !Object.keys(state.tests).length && !Object.keys(state.speak).length;
  const left = plan.length - doneCount;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] [&>*]:min-w-0">
      <div className="flex flex-col gap-4">
      <section aria-labelledby="plan-heading" className="card oli-fade overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-5 sm:px-6">
          <div className="min-w-0">
            <h2 id="plan-heading" className="text-xl font-semibold">
              {left === 0 ? "Xong việc hôm nay" : `Việc hôm nay · còn ${left}`}
            </h2>
            <p className="text-sm text-ink-soft">
              {goal?.title} · {map.level} · {prefs.minutes} phút mỗi ngày
            </p>
          </div>
          <span
            className="grid size-14 shrink-0 place-items-center rounded-full"
            style={{ background: `conic-gradient(var(--accent) ${plan.length ? (doneCount / plan.length) * 100 : 0}%, var(--line) 0)` }}
          >
            <span className="grid size-11 place-items-center rounded-full bg-sheet text-sm font-semibold tabular-nums">
              {doneCount}/{plan.length}
              <span className="sr-only"> việc đã xong</span>
            </span>
          </span>
        </div>

        <ol className="divide-y divide-line border-t border-line">
          {plan.map((item, i) => {
            const isNext = item === next;
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`flex min-h-16 items-center gap-4 px-5 py-3 transition-colors hover:bg-line/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:px-6 ${
                    isNext ? "bg-accent/5" : ""
                  }`}
                >
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-full ${
                      item.done ? "bg-correct/15 text-correct" : isNext ? "bg-accent text-accent-ink" : "border border-line text-ink-soft"
                    }`}
                  >
                    {item.done ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                        <path d="M5 12l5 5 9-10" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d={KIND_ICON[item.kind]} />
                      </svg>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-ink-soft">{item.label}</span>
                    <span className={`block font-semibold text-pretty ${item.done ? "text-ink-soft line-through decoration-1" : ""}`}>
                      {item.title}
                    </span>
                  </span>
                  {isNext ? (
                    <span className="hidden shrink-0 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-accent-ink sm:inline">
                      {i === 0 || doneCount === 0 ? "Bắt đầu" : "Tiếp theo"}
                    </span>
                  ) : (
                    <span className="shrink-0 text-sm text-ink-soft tabular-nums">{item.done ? "Xong" : `~${item.minutes} phút`}</span>
                  )}
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center gap-3 border-t border-line px-5 py-3 sm:px-6">
          <span className="text-sm tabular-nums">
            Hôm nay ~{Math.min(spent, 999)}/{prefs.minutes} phút
          </span>
          <span
            className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full bg-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={prefs.minutes}
            aria-valuenow={Math.min(spent, prefs.minutes)}
            aria-label="Thời gian học hôm nay (ước tính)"
          >
            <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.min(100, (spent / prefs.minutes) * 100)}%` }} />
          </span>
          <button type="button" onClick={onEdit} className={quiet}>
            Đổi mục tiêu
          </button>
        </div>
      </section>
      {fresh ? (
        <Link href="/foundation" className="card flex min-h-16 items-center justify-between gap-3 px-5 py-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent">
          <span>
            <span className="block font-semibold">Chưa đọc được tiếng Anh?</span>
            <span className="block text-sm text-ink-soft">Bắt đầu từ số 0: phát âm và những câu đầu tiên, 10–15 phút mỗi ngày.</span>
          </span>
          <span aria-hidden="true" className="text-accent">→</span>
        </Link>
      ) : null}
      </div>

      <div className="flex flex-col gap-4">
      <HabitPanel />
      <PhraseOfDay phrases={phrases} now={now} />
      <section aria-labelledby="road-heading" className="card flex flex-col p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 id="road-heading" className="font-semibold">
            Lộ trình {map.level}
          </h2>
          <Link href={`/lessons?level=${lv}`} className={quiet}>
            Mở →
          </Link>
        </div>
        <p className="mt-2 flex items-baseline gap-2">
          <span className="text-4xl font-semibold tabular-nums">{map.percent}%</span>
          <span className="text-sm text-ink-soft">chặng đường {map.level}</span>
        </p>
        <span className="mt-2 block h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${map.percent}%` }} />
        </span>
        <dl className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-line/30 px-3 py-2">
            <dt className="text-xs text-ink-soft">Bài ngữ pháp</dt>
            <dd className="font-semibold tabular-nums">
              {map.lessons.passed}/{map.lessons.total}
            </dd>
          </div>
          <div className="rounded-xl bg-line/30 px-3 py-2">
            <dt className="text-xs text-ink-soft">Từ đã học</dt>
            <dd className="font-semibold tabular-nums">
              {map.words.learned}/{map.words.total}
            </dd>
          </div>
        </dl>
        {map.units.length ? (
          <ol className="mt-4 flex max-h-64 flex-col gap-1.5 overflow-y-auto pr-1">
            {map.units.map((u, i) => {
              const current = u.id === map.current;
              const complete = u.total > 0 && u.passed === u.total;
              return (
                <li key={u.id}>
                  <Link
                    href={`/lessons?level=${lv}#unit-${u.id}`}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                      current ? "bg-accent text-accent-ink" : "hover:bg-line/40"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className={`block text-xs ${current ? "opacity-80" : "text-ink-soft"}`}>Chương {i + 1}</span>
                      <span className="block text-sm font-medium text-pretty">{u.title}</span>
                    </span>
                    <span className={`shrink-0 text-xs tabular-nums ${complete && !current ? "text-correct" : ""}`}>
                      {complete ? "✓ " : ""}
                      {u.passed}/{u.total}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        ) : null}
        {map.lessons.total ? (
          <Link
            href={`/tests/${lv}`}
            className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl border border-line px-4 font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span>Kiểm tra lên cấp</span>
            <span className={`text-sm tabular-nums ${map.levelTest !== null && map.levelTest >= 80 ? "text-correct" : "text-ink-soft"}`}>
              {map.levelTest === null ? "Chưa làm" : `${map.levelTest}%`}
            </span>
          </Link>
        ) : null}
      </section>
      </div>
    </div>
  );
}

/** One Tra câu phrase a day, the same for everyone on that date. */
function PhraseOfDay({ phrases, now }: { phrases: DayPhrase[]; now: Date }) {
  if (!phrases.length) return null;
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
  const p = phrases[day % phrases.length];
  return (
    <section aria-labelledby="phrase-day" className="card p-5">
      <h2 id="phrase-day" className="text-sm font-medium text-ink-soft">
        Câu của ngày
      </h2>
      <p className="en mt-2 text-xl leading-snug" lang="en">
        {p.en}
      </p>
      <p className="mt-1 text-ink-soft">{p.vi}</p>
      <Link href={`/cau/${p.id}`} className={`${quiet} mt-1`}>
        Xem cách dùng →
      </Link>
    </section>
  );
}

