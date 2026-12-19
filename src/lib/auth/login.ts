import { and, eq, gt, lt, sql } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { adminUsers, loginAttempts } from "../db/schema.ts";
import { dummyHash, verifyPassword } from "./password.ts";
import { hashKey } from "./tokens.ts";
import { evaluateLimits, LIMITS } from "./rate-limit-policy.ts";
import { createSession } from "./sessions.ts";
import { findUserByEmail, normalizeEmail } from "./users.ts";
import { writeAudit } from "../audit.ts";

export type LoginResult =
  | { ok: true; token: string; expiresAt: Date; userId: string }
  | { ok: false; reason: "invalid" | "limited"; retryAfterSeconds?: number };

async function countFailures(db: Db, kind: "ip" | "account", key: string, now: Date) {
  const since = new Date(now.getTime() - LIMITS.windowSeconds * 1000);
  const [r] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.kind, kind),
        eq(loginAttempts.keyHash, key),
        eq(loginAttempts.success, false),
        gt(loginAttempts.createdAt, since),
      ),
    );
  return r.n;
}

async function recordFailure(db: Db, ipKey: string, accKey: string) {
  await db.insert(loginAttempts).values([
    { kind: "ip", keyHash: ipKey, success: false },
    { kind: "account", keyHash: accKey, success: false },
  ]);
}

export async function attemptLogin(
  db: Db,
  input: { email: string; password: string; ip: string; userAgent?: string },
  now = new Date(),
): Promise<LoginResult> {
  const email = normalizeEmail(input.email).slice(0, 254);
  const ipKey = hashKey(`ip:${input.ip}`);
  const accKey = hashKey(`acc:${email}`);

  const decision = evaluateLimits({
    ipFailures: await countFailures(db, "ip", ipKey, now),
    accountFailures: await countFailures(db, "account", accKey, now),
  });
  if (!decision.allowed) {
    return { ok: false, reason: "limited", retryAfterSeconds: decision.retryAfterSeconds };
  }

  const user = await findUserByEmail(db, email);
  // Selalu jalankan scrypt supaya waktu respons tidak membocorkan keberadaan akun.
  const valid = await verifyPassword(
    input.password.slice(0, 1024),
    user ? user.passwordHash : await dummyHash(),
  );

  if (!user || user.disabled || !valid) {
    await recordFailure(db, ipKey, accKey);
    await writeAudit(db, {
      actor: { id: null, email: null },
      action: "login.failed",
      target: user ? user.id : undefined,
      ip: input.ip,
    });
    return { ok: false, reason: "invalid" };
  }

  // Sukses: hapus hitungan gagal akun ini dan bersihkan catatan lama.
  await db
    .delete(loginAttempts)
    .where(and(eq(loginAttempts.kind, "account"), eq(loginAttempts.keyHash, accKey)));
  await db
    .delete(loginAttempts)
    .where(lt(loginAttempts.createdAt, new Date(now.getTime() - 24 * 3600 * 1000)));
  await db.update(adminUsers).set({ lastLoginAt: now }).where(eq(adminUsers.id, user.id));
  const session = await createSession(db, user.id, { ip: input.ip, userAgent: input.userAgent }, now);
  await writeAudit(db, {
    actor: { id: user.id, email: user.email },
    action: "login.success",
    ip: input.ip,
  });
  return { ok: true, token: session.token, expiresAt: session.expiresAt, userId: user.id };
}
