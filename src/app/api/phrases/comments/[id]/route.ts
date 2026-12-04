import { REPORTS_TO_HIDE_KEPT } from "@/lib/phrases/comments";
import { deleteThread } from "@/lib/phrases/comments-db";
import { fromOtherSite, json, jsonError, needUser } from "@/lib/server/api";
import type { SqlDb } from "@/lib/server/db";

type Comment = { user_id: number; status: string; editor: number; kept: number; reports: number };

async function load(db: SqlDb, id: number) {
  return db.prepare("SELECT user_id, status, editor, kept, reports FROM phrase_comments WHERE id = ?").bind(id).first<Comment>();
}

/** Reports a comment. The first report hides it until an administrator looks at it. */
export async function POST(request: Request, ctxRoute: RouteContext<"/api/phrases/comments/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  const c = Number.isInteger(id) ? await load(ctx.db, id) : null;
  if (!c || c.status !== "approved") return jsonError(404, "Không tìm thấy bình luận.");
  if (c.user_id === ctx.user.id || c.editor) return json({ ok: true });
  const done = await ctx.db
    .prepare("INSERT OR IGNORE INTO phrase_comment_reports (comment_id, user_id, created_at) VALUES (?, ?, ?) RETURNING comment_id")
    .bind(id, ctx.user.id, new Date().toISOString())
    .first();
  if (done) {
    const reports = c.reports + 1;
    const hide = !c.kept || reports >= REPORTS_TO_HIDE_KEPT;
    await ctx.db.prepare("UPDATE phrase_comments SET reports = ?, status = ? WHERE id = ?").bind(reports, hide ? "reported" : c.status, id).run();
  }
  return json({ ok: true });
}

/** Deletes one's own comment (and its replies). */
export async function DELETE(request: Request, ctxRoute: RouteContext<"/api/phrases/comments/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  const c = Number.isInteger(id) ? await load(ctx.db, id) : null;
  if (!c || (c.user_id !== ctx.user.id && ctx.user.role !== "admin")) return jsonError(404, "Không tìm thấy bình luận.");
  await deleteThread(ctx.db, id);
  return json({ ok: true });
}
