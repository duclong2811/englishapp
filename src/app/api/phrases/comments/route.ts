import { getPhrase } from "@/lib/phrases";
import { COMMENTS_PER_DAY, displayName, hasLink, newCommentSchema, TRUSTED_AFTER, type CommentStatus, type PublicComment } from "@/lib/phrases/comments";
import { fromOtherSite, json, jsonError, needUser, readBody } from "@/lib/server/api";
import { getViewer } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { vnDay } from "@/lib/server/quota";

type Row = Omit<PublicComment, "name" | "mine"> & { user_id: number; user_name: string | null };

/** Approved comments of a phrase, plus the viewer's own comments whatever their status. */
export async function GET(request: Request) {
  const phraseId = new URL(request.url).searchParams.get("phrase") ?? "";
  const db = await getDb();
  if (!db) return json({ enabled: false, comments: [] });
  if (!getPhrase(phraseId)) return jsonError(404, "Không tìm thấy câu này.");
  const viewer = await getViewer();
  const me = viewer.kind === "member" || viewer.kind === "admin" ? viewer.user.id : -1;
  const { results } = await db
    .prepare(
      `SELECT c.id, c.parent_id, c.body, c.editor, c.created_at, c.status, c.user_id, u.name AS user_name
       FROM phrase_comments c LEFT JOIN users u ON u.id = c.user_id
       WHERE c.phrase_id = ? AND (c.status = 'approved' OR c.user_id = ?) ORDER BY c.id LIMIT 300`,
    )
    .bind(phraseId, me)
    .all<Row>();
  const comments: PublicComment[] = results.map((r) => ({
    id: r.id,
    parent_id: r.parent_id,
    body: r.body,
    name: displayName(r.user_name, Boolean(r.editor)),
    editor: r.editor,
    created_at: r.created_at,
    status: r.status,
    mine: r.user_id === me,
  }));
  return json({ enabled: true, comments });
}

/** Posts a comment or a reply. New learners' comments wait for review. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  if (Number(request.headers.get("content-length")) > 4096) return jsonError(413, "Bình luận quá dài.");
  const data = await readBody(request, newCommentSchema);
  if (!data) return jsonError(400, "Bình luận cần từ 2 đến 500 ký tự.");
  if (!getPhrase(data.phraseId)) return jsonError(404, "Không tìm thấy câu này.");
  if (hasLink(data.body)) return jsonError(400, "Bình luận không được chứa đường link hay địa chỉ email.");

  if (data.parentId) {
    const parent = await ctx.db
      .prepare("SELECT phrase_id, parent_id, status, user_id FROM phrase_comments WHERE id = ?")
      .bind(data.parentId)
      .first<{ phrase_id: string; parent_id: number | null; status: CommentStatus; user_id: number }>();
    const visible = parent && (parent.status === "approved" || parent.user_id === ctx.user.id);
    if (!parent || !visible || parent.phrase_id !== data.phraseId || parent.parent_id !== null) {
      return jsonError(400, "Không trả lời được bình luận này.");
    }
  }

  const admin = ctx.user.role === "admin";
  let status: CommentStatus = "approved";
  if (!admin) {
    const since = new Date(`${vnDay()}T00:00:00+07:00`).toISOString();
    const today = await ctx.db
      .prepare("SELECT COUNT(*) AS n FROM phrase_comments WHERE user_id = ? AND created_at >= ?")
      .bind(ctx.user.id, since)
      .first<{ n: number }>();
    if ((today?.n ?? 0) >= COMMENTS_PER_DAY) return jsonError(429, `Mỗi ngày bạn bình luận được ${COMMENTS_PER_DAY} lần. Hẹn bạn ngày mai nhé.`);
    const approved = await ctx.db
      .prepare("SELECT COUNT(*) AS n FROM phrase_comments WHERE user_id = ? AND status = 'approved' AND editor = 0")
      .bind(ctx.user.id)
      .first<{ n: number }>();
    if ((approved?.n ?? 0) < TRUSTED_AFTER) status = "pending";
  }

  const now = new Date().toISOString();
  const row = await ctx.db
    .prepare(
      `INSERT INTO phrase_comments (phrase_id, user_id, parent_id, body, status, editor, created_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
    )
    .bind(data.phraseId, ctx.user.id, data.parentId ?? null, data.body, status, admin ? 1 : 0, now, status === "approved" ? now : null)
    .first<{ id: number }>();
  const comment: PublicComment = {
    id: row!.id,
    parent_id: data.parentId ?? null,
    body: data.body,
    name: displayName(ctx.user.name, admin),
    editor: admin ? 1 : 0,
    created_at: now,
    status,
    mine: true,
  };
  return json({ comment }, { status: 201 });
}
