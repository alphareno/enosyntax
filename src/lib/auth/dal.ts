import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireDb, getDb } from "../db/client.ts";
import { getSessionUser, deleteSession, type SessionUser } from "./sessions.ts";
import { isSameOrigin } from "./csrf.ts";
import { getClientIp } from "./client-ip.ts";
import type { Role } from "./users.ts";

const isProd = process.env.NODE_ENV === "production";
export const SESSION_COOKIE = isProd ? "__Host-es_session" : "es_session";

export async function setSessionCookie(token: string, expiresAt: Date) {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  (await cookies()).set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

/** Sesi aktif atau null. Selalu cek DB, bukan hanya keberadaan cookie. */
export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const db = getDb();
  if (!db) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return await getSessionUser(db, token);
  } catch {
    return null;
  }
});

/** Dipakai di setiap page dan server action admin. */
export async function requireUser(role?: Role): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (role === "owner" && user.role !== "owner") redirect("/admin?denied=1");
  return user;
}

export async function destroyCurrentSession() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (token && getDb()) await deleteSession(requireDb(), token);
  await clearSessionCookie();
}

export class CsrfError extends Error {}

/** Tolak mutation lintas origin. Dipanggil di awal setiap server action. */
export async function assertSameOrigin() {
  const h = await headers();
  if (!isSameOrigin(h.get("origin"), h.get("host"))) {
    throw new CsrfError("Cross-origin request rejected");
  }
}

export async function requestMeta() {
  const h = await headers();
  return { ip: getClientIp(h), userAgent: h.get("user-agent") ?? undefined };
}
