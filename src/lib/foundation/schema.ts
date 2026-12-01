import { z } from "zod";
import { exerciseSchema } from "@/lib/grammar/schema";

const text = z.string().trim().min(1);
const ipa = text.regex(/^\/[^/]+\/$/);
const example = z.object({ en: text, vi: text, ipa: ipa.optional() });

const step = z.discriminatedUnion("type", [
  z.object({ type: z.literal("explain"), heading: text, body: z.array(text).min(1), examples: z.array(example) }),
  z.object({
    type: z.literal("sound"), symbol: ipa, howTo: text, likeVi: text,
    words: z.array(example.extend({ ipa })).min(4).max(6),
    pairs: z.array(z.tuple([text, text])).optional(),
  }),
  z.object({ type: z.literal("words"), ids: z.array(text).min(8).max(12) }),
  z.object({ type: z.literal("lesson"), id: text, note: text }),
  z.object({ type: z.literal("quiz"), exercises: z.array(exerciseSchema).min(5).max(8) }),
]);

export const foundationDaySchema = z.object({
  day: z.number().int().min(1).max(30),
  title: text,
  goal: text,
  steps: z.array(step).min(3).max(5),
}).superRefine(({ steps }, ctx) => {
  const teaching = steps.filter(({ type }) => type === "explain" || type === "sound").length;
  const hasLesson = steps[teaching + 1]?.type === "lesson";
  if (teaching < 1 || teaching > 2 ||
      steps.slice(0, teaching).some(({ type }) => type !== "explain" && type !== "sound") ||
      steps[teaching]?.type !== "words" || steps.at(-1)?.type !== "quiz" ||
      steps.length !== teaching + (hasLesson ? 3 : 2)) {
    ctx.addIssue({ code: "custom", path: ["steps"], message: "Expected teaching, words, optional lesson, and quiz in order" });
  }
  for (const s of steps) if (s.type === "quiz") {
    for (const ex of s.exercises) {
      if (ex.type === "choice" && (ex.answer >= ex.options.length ||
          ex.options.some((option) => !option.trim()) || new Set(ex.options.map((option) => option.trim().toLowerCase())).size !== ex.options.length)) {
        ctx.addIssue({ code: "custom", path: ["steps"], message: "Choice needs a valid answer and distinct options" });
      }
      if (("answers" in ex && ex.answers.some((answer) => !answer.trim())) ||
          (ex.type === "order" && ex.words.some((word) => !word.trim()))) {
        ctx.addIssue({ code: "custom", path: ["steps"], message: "Quiz answers cannot be blank" });
      }
    }
  }
});

export type FoundationDay = z.infer<typeof foundationDaySchema>;
