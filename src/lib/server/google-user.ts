import "server-only";
import { findUser, findUserByEmail, isAdminEmail } from "./auth";
import type { SqlDb } from "./db";
import type { GoogleIdentity } from "./google-oauth";

async function googleUserId(db: SqlDb, subject: string) {
  const identity = await db.prepare("SELECT user_id FROM user_identities WHERE provider = 'google' AND subject = ?")
    .bind(subject).first<{ user_id: number }>();
  return identity?.user_id;
}

export async function resolveGoogleUser(db: SqlDb, identity: GoogleIdentity) {
  const linked = await googleUserId(db, identity.sub);
  if (linked !== undefined) return findUser(db, linked);

  const now = new Date().toISOString();
  let account = await findUserByEmail(db, identity.email);
  if (!account) {
    await db.prepare(
      `INSERT OR IGNORE INTO users (email, name, password_hash, password_salt, role, status, created_at)
       VALUES (?, ?, '', '', ?, 'active', ?)`,
    ).bind(identity.email, identity.name, isAdminEmail(identity.email) ? "admin" : "member", now).run();
    account = await findUserByEmail(db, identity.email);
  }
  if (!account || account.status !== "active") return account;
  await db.prepare(
    `INSERT OR IGNORE INTO user_identities (provider, subject, user_id, email, created_at)
     SELECT 'google', ?, id, ?, ? FROM users WHERE id = ? AND status = 'active'`,
  ).bind(identity.sub, identity.email, now, account.id).run();
  const id = await googleUserId(db, identity.sub);
  return id === undefined ? null : findUser(db, id);
}
