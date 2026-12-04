import { z } from "zod";

/**
 * The "textbook page" parts every content page can carry (docs/page-standard.md):
 * a quick answer at the top, diagrams inside sections, and at the bottom
 * frequently asked questions, sources and the date of the last review.
 */

/** A point or span on a past–now–future line. Positions: -1 far past, 0 now, 1 future. */
const timelineEvent = z.object({
  kind: z.enum(["point", "span", "repeat"]),
  from: z.number().min(-1).max(1),
  to: z.number().min(-1).max(1).optional(),
  /** Short Vietnamese label. */
  label: z.string().min(1).max(40),
});

export const diagramSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("timeline"),
    /** One Vietnamese sentence under the drawing: what it shows. */
    caption: z.string().min(10),
    events: z.array(timelineEvent).min(1).max(4),
  }),
]);

export const bookSchema = z.object({
  /** 1–3 short sentences answering the page's question at once ("Ghi nhớ nhanh"). */
  quick: z.array(z.string().min(10).max(220)).min(1).max(3),
  /** Questions learners actually ask, answered in 1–3 sentences each. */
  faq: z.array(z.object({ q: z.string().min(8).max(120), a: z.string().min(20).max(500) })).min(3).max(6),
  /** Reference works the content was checked against (dictionaries, grammar books). */
  sources: z.array(z.object({ title: z.string().min(3), url: z.string().url().optional() })).min(1).max(5),
  /** Date of the last review, YYYY-MM-DD. */
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type Diagram = z.infer<typeof diagramSchema>;
export type Book = z.infer<typeof bookSchema>;

/** "2026-12-04" → "4/12/2026". */
export function viDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d}/${m}/${y}`;
}
