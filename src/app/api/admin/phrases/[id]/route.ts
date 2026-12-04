import { reviewSchema } from "@/lib/phrases/posts";
import { fromOtherSite, json, jsonError, needUser, readBody } from "@/lib/server/api";

/** Approves or rejects a post; a question is approved together with its answer. */
export async function PATCH(request: Request, ctxRoute: RouteContext<"/api/admin/phrases/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  const data = await readBody(request, reviewSchema);
  if (!Number.isInteger(id) || !data) return jsonError(400, "Dữ liệu không hợp lệ.");
  const post = await ctx.db.prepare("SELECT kind, answer FROM phrase_posts WHERE id = ?").bind(id).first<{ kind: string; answer: string }>();
  if (!post) return jsonError(404, "Không tìm thấy bài gửi.");
  const answer = data.answer ?? post.answer;
  if (data.status === "approved" && post.kind === "question" && answer.length < 2) {
    return jsonError(400, "Viết câu trả lời trước khi duyệt câu hỏi.");
  }
  await ctx.db
    .prepare("UPDATE phrase_posts SET status = ?, answer = ?, reviewed_at = ? WHERE id = ?")
    .bind(data.status, answer, data.status === "pending" ? null : new Date().toISOString(), id)
    .run();
  return json({ ok: true });
}

export async function DELETE(request: Request, ctxRoute: RouteContext<"/api/admin/phrases/[id]">) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser({ admin: true });
  if (ctx instanceof Response) return ctx;
  const id = Number((await ctxRoute.params).id);
  if (!Number.isInteger(id)) return jsonError(400, "Dữ liệu không hợp lệ.");
  await ctx.db.prepare("DELETE FROM phrase_posts WHERE id = ?").bind(id).run();
  return json({ ok: true });
}
