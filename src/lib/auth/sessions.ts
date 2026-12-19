import { and, eq, gt, ne, lt } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { adminSessions, adminUsers } from "../db/schema.ts";
import { hashToken, newToken } from "./tokens.ts";

export const SESSION_ABSOLUTE_MS = 12 * 60 * 60 * 1000;
export const SESSION_IDLE_MS = 2 * 60 * 60 * 1000;
const TOUCH_AFTER_MS = 5 * 60 * 1000;

export type SessionUser = {
  sessionId: string;
  userId: string;
  email: string;
  role: string;
};

export async function createSession(
  db: Db,
  userId: string,
  meta: { ip?: string; userAgent?: string },
  now = new Date(),
) {
  const token = newToken();
  const expiresAt = new Date(now.getTime() + SESSION_ABSOLUTE_MS);
  await db.insert(adminSessions).values({
    userId,
    tokenHash: hashToken(token),
    expiresAt,
    lastSeenAt: now,
    ip: meta.ip?.slice(0, 64) ?? null,
    userAgent: meta.userAgent?.slice(0, 200) ?? null,
  });
  return { token, expiresAt };
}

export async function getSessionUser(
  db: Db,
  token: string,
  now = new Date(),
): Promise<SessionUser | null> {
  if (!token || token.length > 128) return null;
  const [row] = await db
    .select({
      sessionId: adminSessions.id,
      userId: adminUsers.id,
      email: adminUsers.email,
      role: adminUsers.role,
      expiresAt: adminSessions.expiresAt,
      lastSeenAt: adminSessions.lastSeenAt,
      disabled: adminUsers.disabled,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminUsers.id, adminSessions.userId))
    .where(
      and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, now)),
    )
    .limit(1);
  if (!row || row.disabled) return null;
  if (now.getTime() - row.lastSeenAt.getTime() > SESSION_IDLE_MS) {
    await db.delete(adminSessions).where(eq(adminSessions.id, row.sessionId));
    return null;
  }
  if (now.getTime() - row.lastSeenAt.getTime() > TOUCH_AFTER_MS) {
    await db
      .update(adminSessions)
      .set({ lastSeenAt: now })
      .where(eq(adminSessions.id, row.sessionId));
  }
  return {
    sessionId: row.sessionId,
    userId: row.userId,
    email: row.email,
    role: row.role,
  };
}

export async function deleteSession(db: Db, token: string) {
  await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)));
}

export async function deleteOtherSessions(db: Db, userId: string, keepSessionId: string) {
  await db
    .delete(adminSessions)
    .where(and(eq(adminSessions.userId, userId), ne(adminSessions.id, keepSessionId)));
}

export async function deleteAllSessions(db: Db, userId: string) {
  await db.delete(adminSessions).where(eq(adminSessions.userId, userId));
}

export async function purgeExpiredSessions(db: Db, now = new Date()) {
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));
}
