import { displayName, type AdminComment } from "@/lib/phrases/comments";
import { json, needUser } from "@/lib/server/api";

const STATUSES = ["pending", "reported", "approved", "hidden"] as const;

/** Comments by status (pending first by default), with the author's email, and the size of each queue. */
export async function GET(request: Request) {
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const asked = new URL(request.url).searchParams.get("status");
  const status = STATUSES.find((s) => s === asked) ?? "pending";
  const { results } = await ctx.db
    .prepare(
      `SELECT c.id, c.phrase_id, c.parent_id, c.body, c.editor, c.created_at, c.status, c.user_id, c.reports, c.kept,
              u.email, u.name AS user_name
       FROM phrase_comments c LEFT JOIN users u ON u.id = c.user_id
       WHERE c.status = ? ORDER BY c.id ${status === "approved" || status === "hidden" ? "DESC" : "ASC"} LIMIT 100`,
    )
    .bind(status)
    .all<Omit<AdminComment, "name" | "mine"> & { user_name: string | null }>();
  const counts = await ctx.db
    .prepare("SELECT status, COUNT(*) AS n FROM phrase_comments WHERE status IN ('pending', 'reported') GROUP BY status")
    .all<{ status: string; n: number }>();
  const comments: AdminComment[] = results.map(({ user_name, ...r }) => ({ ...r, name: displayName(user_name, Boolean(r.editor)), mine: r.user_id === ctx.user.id }));
  return json({ comments, counts: Object.fromEntries(counts.results.map((c) => [c.status, c.n])) });
}
