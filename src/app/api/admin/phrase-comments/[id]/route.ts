import { moderateSchema } from "@/lib/phrases/comments";
import { deleteThread } from "@/lib/phrases/comments-db";
import { fromOtherSite, json, jsonError, needUser, readBody } from "@/lib/server/api";

/**
 * approved: publish (a reported comment that is kept needs several new reports to hide again);
 * hidden: take it down.
 */
export async function PATCH(request: Request, ctxRoute: RouteContext<"/api/admin/phrase-comments/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  const data = await readBody(request, moderateSchema);
  if (!Number.isInteger(id) || !data) return jsonError(400, "Dữ liệu không hợp lệ.");
  const c = await ctx.db.prepare("SELECT status FROM phrase_comments WHERE id = ?").bind(id).first<{ status: string }>();
  if (!c) return jsonError(404, "Không tìm thấy bình luận.");
  const now = new Date().toISOString();
  if (data.status === "approved") {
    const kept = c.status === "reported" || c.status === "hidden";
    await ctx.db
      .prepare(`UPDATE phrase_comments SET status = 'approved', reviewed_at = ?${kept ? ", kept = 1, reports = 0" : ""} WHERE id = ?`)
      .bind(now, id)
      .run();
  } else {
    await ctx.db.prepare("UPDATE phrase_comments SET status = 'hidden', reviewed_at = ? WHERE id = ?").bind(now, id).run();
  }
  return json({ ok: true });
}

export async function DELETE(request: Request, ctxRoute: RouteContext<"/api/admin/phrase-comments/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  if (!Number.isInteger(id)) return jsonError(400, "Dữ liệu không hợp lệ.");
  await deleteThread(ctx.db, id);
  return json({ ok: true });
}
