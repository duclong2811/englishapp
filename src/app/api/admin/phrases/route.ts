import type { FullPost } from "@/lib/phrases/posts";
import { json, needUser } from "@/lib/server/api";

/** Posts waiting for review (or ?status=approved|rejected), with the author's email. */
export async function GET(request: Request) {
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const asked = new URL(request.url).searchParams.get("status");
  const status = asked === "approved" || asked === "rejected" ? asked : "pending";
  const { results } = await ctx.db
    .prepare(
      `SELECT p.id, p.kind, p.phrase_id, p.body, p.note, p.answer, p.status, p.created_at, p.reviewed_at, p.user_id, u.email
       FROM phrase_posts p LEFT JOIN users u ON u.id = p.user_id
       WHERE p.status = ? ORDER BY p.id ${status === "pending" ? "ASC" : "DESC"} LIMIT 100`,
    )
    .bind(status)
    .all<FullPost>();
  const pending = await ctx.db.prepare("SELECT COUNT(*) AS n FROM phrase_posts WHERE status = 'pending'").first<{ n: number }>();
  return json({ posts: results, pending: pending?.n ?? 0 });
}
