import type { SqlDb } from "@/lib/server/db";

/** Removes a comment with its replies and their reports. */
export async function deleteThread(db: SqlDb, id: number) {
  await db.prepare("DELETE FROM phrase_comment_reports WHERE comment_id IN (SELECT id FROM phrase_comments WHERE id = ? OR parent_id = ?)").bind(id, id).run();
  await db.prepare("DELETE FROM phrase_comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
}
