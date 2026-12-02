import "server-only";
import { findUser, findUserByEmail, isAdminEmail } from "./auth";
import type { SqlDb } from "./db";
import type { GoogleIdentity } from "./google-oauth";

async function googleUserId(db: SqlDb, subject: string) {
  const identity = await db.prepare("SELECT user_id FROM user_identities WHERE provider = 'google' AND subject = ?")
    .bind(subject).first<{ user_id: number }>();
  return identity?.user_id;
}

export async function linkGoogleUser(db: SqlDb, identity: GoogleIdentity, userId: number) {
  await db.prepare(
    `INSERT OR IGNORE INTO user_identities (provider, subject, user_id, email, created_at)
     SELECT 'google', ?, id, ?, ? FROM users WHERE id = ? AND status = 'active'`,
  ).bind(identity.sub, identity.email, new Date().toISOString(), userId).run();
  return await googleUserId(db, identity.sub) === userId;
}

export async function resolveGoogleUser(db: SqlDb, identity: GoogleIdentity) {
  const linked = await googleUserId(db, identity.sub);
  if (linked !== undefined) return { user: await findUser(db, linked) };

  const domain = identity.email.slice(identity.email.lastIndexOf("@") + 1);
  const authoritative = domain === "gmail.com" || domain === identity.hd?.toLowerCase();
  let account = await findUserByEmail(db, identity.email);
  if (!account) {
    const created = await db.prepare(
      `INSERT OR IGNORE INTO users (email, name, password_hash, password_salt, role, status, created_at)
       VALUES (?, ?, '', '', ?, 'active', ?) RETURNING id`,
    ).bind(identity.email, identity.name, authoritative && isAdminEmail(identity.email) ? "admin" : "member", new Date().toISOString())
      .first<{ id: number }>();
    account = await findUserByEmail(db, identity.email);
    if (created && account?.id === created.id) {
      return { user: await linkGoogleUser(db, identity, account.id) ? account : null };
    }
  }
  if (!authoritative) {
    // A parallel callback can already have linked this subject.
    const id = await googleUserId(db, identity.sub);
    return id === undefined ? { reason: "link" as const } : { user: await findUser(db, id) };
  }
  if (!account || account.status !== "active") return { user: account };
  if (await linkGoogleUser(db, identity, account.id)) return { user: account };
  const id = await googleUserId(db, identity.sub);
  return { user: id === undefined ? null : await findUser(db, id) };
}
