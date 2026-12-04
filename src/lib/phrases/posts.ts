import { z } from "zod";

/**
 * Learner posts on Tra câu: a question ("how do I say …?") or another way to
 * say an existing phrase. Nothing is shown publicly until an administrator
 * approves it; questions are approved together with an answer.
 */
export const PHRASE_POSTS_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS phrase_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    kind TEXT NOT NULL,
    phrase_id TEXT,
    body TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    answer TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL,
    reviewed_at TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS phrase_posts_status ON phrase_posts(status, created_at)",
  "CREATE INDEX IF NOT EXISTS phrase_posts_phrase ON phrase_posts(phrase_id, status)",
  "CREATE INDEX IF NOT EXISTS phrase_posts_user ON phrase_posts(user_id, created_at)",
] as const;

/** Posts one learner may send per Vietnam day. */
export const POSTS_PER_DAY = 10;

const text = (max: number) => z.string().trim().min(2).max(max);

export const newPostSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("question"),
    /** What they want to say, usually in Vietnamese. */
    body: text(200),
    /** Where or to whom they will say it. */
    note: z.string().trim().max(300).default(""),
  }),
  z.object({
    kind: z.literal("suggestion"),
    phraseId: z.string().regex(/^[a-z0-9-]{1,80}$/),
    /** Another English way to say the phrase. */
    body: text(160),
    /** When to use it. */
    note: z.string().trim().max(300).default(""),
  }),
]);

export const reviewSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
  /** Required to approve a question. */
  answer: z.string().trim().max(1000).optional(),
});

export type PostKind = "question" | "suggestion";
export type PostStatus = "pending" | "approved" | "rejected";

/** What the public sees of an approved post (no author). */
export type PublicPost = { id: number; kind: PostKind; phrase_id: string | null; body: string; note: string; answer: string; created_at: string };
/** A post as its author or an administrator sees it. */
export type FullPost = PublicPost & { status: PostStatus; reviewed_at: string | null; user_id: number; email?: string };
