import { z } from "zod";

/**
 * Comments and one level of replies on Tra câu phrase pages.
 *
 * - Only signed-in learners can comment: at most COMMENTS_PER_DAY a day, no links.
 * - New learners wait for review; after TRUSTED_AFTER approved comments their
 *   comments appear at once. Administrators' comments appear at once with an
 *   "Ban biên soạn" label.
 * - Any report hides a comment until an administrator looks at it. A comment the
 *   administrator kept is hidden again only after REPORTS_TO_HIDE_KEPT reports.
 * - Comments load in the browser, so search engines index only the edited page.
 */
export const PHRASE_COMMENTS_SCHEMA = [
  `CREATE TABLE IF NOT EXISTS phrase_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phrase_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    parent_id INTEGER,
    body TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    editor INTEGER NOT NULL DEFAULT 0,
    reports INTEGER NOT NULL DEFAULT 0,
    kept INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    reviewed_at TEXT
  )`,
  "CREATE INDEX IF NOT EXISTS phrase_comments_phrase ON phrase_comments(phrase_id, status)",
  "CREATE INDEX IF NOT EXISTS phrase_comments_status ON phrase_comments(status, created_at)",
  "CREATE INDEX IF NOT EXISTS phrase_comments_user ON phrase_comments(user_id, created_at)",
  `CREATE TABLE IF NOT EXISTS phrase_comment_reports (
    comment_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (comment_id, user_id)
  )`,
] as const;

export const COMMENTS_PER_DAY = 10;
export const COMMENT_MAX = 500;
export const TRUSTED_AFTER = 3;
export const REPORTS_TO_HIDE_KEPT = 3;

/** pending: waiting for review; approved: public; reported: hidden after a report; hidden: removed by an admin. */
export type CommentStatus = "pending" | "approved" | "reported" | "hidden";

/** Web addresses, e-mail addresses and bare domains ("abc.com"). */
const LINK = /(https?:\/\/|www\.|@[a-z0-9-]+\.[a-z]{2,}|\b[a-z0-9-]+\.(com|net|org|vn|io|info|xyz|me|co|ly|gl|link|shop|store|top|site|online)\b)/i;

export function hasLink(text: string) {
  return LINK.test(text);
}

export const newCommentSchema = z.object({
  phraseId: z.string().regex(/^[a-z0-9-]{1,80}$/),
  parentId: z.number().int().positive().optional(),
  body: z
    .string()
    .trim()
    .min(2)
    .max(COMMENT_MAX)
    .transform((s) => s.replace(/\n{3,}/g, "\n\n")),
});

export const moderateSchema = z.object({ status: z.enum(["approved", "hidden"]) });

/** A comment as the phrase page shows it. */
export type PublicComment = {
  id: number;
  parent_id: number | null;
  body: string;
  name: string;
  editor: number;
  created_at: string;
  status: CommentStatus;
  mine: boolean;
};

/** A comment in the admin queue. */
export type AdminComment = PublicComment & { phrase_id: string; user_id: number; email: string | null; reports: number; kept: number };

/** The name shown next to a comment: the account's name cut to 30 characters, never the e-mail. */
export function displayName(name: string | null | undefined, editor: boolean) {
  if (editor) return "Ban biên soạn";
  const n = (name ?? "").trim().replace(/\s+/g, " ");
  if (!n || n.includes("@")) return "Người học";
  return n.length > 30 ? `${n.slice(0, 29)}…` : n;
}
