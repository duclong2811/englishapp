import { getPhrase } from "@/lib/phrases";
import { newPostSchema, POSTS_PER_DAY, type FullPost, type PublicPost } from "@/lib/phrases/posts";
import { fromOtherSite, json, jsonError, needUser, readBody } from "@/lib/server/api";
import { getViewer } from "@/lib/server/auth";
import { getDb } from "@/lib/server/db";
import { vnDay } from "@/lib/server/quota";

const PUBLIC = "id, kind, phrase_id, body, note, answer, created_at";

/**
 * ?phrase=<id>: approved suggestions for that phrase.
 * ?kind=question: the latest approved questions with their answers.
 * ?mine=1: the signed-in learner's own posts, any status.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const db = await getDb();
  if (!db) return json({ enabled: false, posts: [] });

  if (url.searchParams.get("mine")) {
    const viewer = await getViewer();
    if (viewer.kind !== "member" && viewer.kind !== "admin") return json({ enabled: true, posts: [] });
    const { results } = await db
      .prepare(`SELECT ${PUBLIC}, status, reviewed_at, user_id FROM phrase_posts WHERE user_id = ? ORDER BY id DESC LIMIT 30`)
      .bind(viewer.user.id)
      .all<FullPost>();
    return json({ enabled: true, posts: results });
  }

  const phrase = url.searchParams.get("phrase");
  if (phrase) {
    const { results } = await db
      .prepare(`SELECT ${PUBLIC} FROM phrase_posts WHERE phrase_id = ? AND kind = 'suggestion' AND status = 'approved' ORDER BY id LIMIT 20`)
      .bind(phrase)
      .all<PublicPost>();
    return json({ enabled: true, posts: results });
  }

  const { results } = await db
    .prepare(`SELECT ${PUBLIC} FROM phrase_posts WHERE kind = 'question' AND status = 'approved' ORDER BY reviewed_at DESC LIMIT 20`)
    .all<PublicPost>();
  return json({ enabled: true, posts: results });
}

/** Sends a question or a suggestion for review. */
export async function POST(request: Request) {
  if (fromOtherSite(request)) return jsonError(403, "Forbidden");
  const ctx = await needUser();
  if (ctx instanceof Response) return ctx;
  if (Number(request.headers.get("content-length")) > 4096) return jsonError(413, "Nội dung quá dài.");
  const data = await readBody(request, newPostSchema);
  if (!data) return jsonError(400, "Nội dung chưa hợp lệ: viết từ 2 ký tự, không quá dài.");
  const phraseId = data.kind === "suggestion" ? data.phraseId : null;
  if (phraseId && !getPhrase(phraseId)) return jsonError(404, "Không tìm thấy câu này.");

  if (ctx.user.role !== "admin") {
    const since = new Date(`${vnDay()}T00:00:00+07:00`).toISOString();
    const row = await ctx.db
      .prepare("SELECT COUNT(*) AS n FROM phrase_posts WHERE user_id = ? AND created_at >= ?")
      .bind(ctx.user.id, since)
      .first<{ n: number }>();
    if ((row?.n ?? 0) >= POSTS_PER_DAY) return jsonError(429, `Mỗi ngày bạn gửi được ${POSTS_PER_DAY} lần. Hẹn bạn ngày mai nhé.`);
  }

  const now = new Date().toISOString();
  await ctx.db
    .prepare("INSERT INTO phrase_posts (user_id, kind, phrase_id, body, note, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(ctx.user.id, data.kind, phraseId, data.body, data.note, now)
    .run();
  return json({ ok: true }, { status: 201 });
}
