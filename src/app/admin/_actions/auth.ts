"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, requireDb } from "@/lib/db/client";
import { adminUsers } from "@/lib/db/schema";
import { attemptLogin } from "@/lib/auth/login";
import { hashPassword, validatePasswordStrength, verifyPassword } from "@/lib/auth/password";
import { deleteOtherSessions } from "@/lib/auth/sessions";
import {
  assertSameOrigin,
  destroyCurrentSession,
  getCurrentUser,
  requestMeta,
  requireUser,
  setSessionCookie,
} from "@/lib/auth/dal";
import { writeAudit } from "@/lib/audit";
import type { FormState } from "./types";

const GENERIC = "Invalid email or password.";

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const db = getDb();
  if (!db) return { message: "Admin is not configured (DATABASE_URL is missing)." };
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { message: GENERIC };
  const meta = await requestMeta();
  let result;
  try {
    result = await attemptLogin(db, { email, password, ...meta });
  } catch {
    return { message: "Something went wrong. Try again." };
  }
  if (!result.ok) {
    return {
      message:
        result.reason === "limited"
          ? "Too many attempts. Try again in a few minutes."
          : GENERIC,
    };
  }
  await setSessionCookie(result.token, result.expiresAt);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await assertSameOrigin();
  const user = await getCurrentUser();
  if (user) {
    const { ip } = await requestMeta();
    await writeAudit(requireDb(), {
      actor: { id: user.userId, email: user.email },
      action: "logout",
      ip,
    });
  }
  await destroyCurrentSession();
  redirect("/admin/login");
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const user = await requireUser();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const db = requireDb();

  const [row] = await db.select().from(adminUsers).where(eq(adminUsers.id, user.userId)).limit(1);
  if (!row || !(await verifyPassword(current, row.passwordHash))) {
    return { errors: { current: "Current password is incorrect." } };
  }
  const weak = validatePasswordStrength(next);
  if (weak) return { errors: { next: weak } };
  if (next !== confirm) return { errors: { confirm: "Passwords do not match." } };
  if (next === current) return { errors: { next: "Use a different password." } };

  const passwordHash = await hashPassword(next);
  await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, user.userId));
  await deleteOtherSessions(db, user.userId, user.sessionId);
  const { ip } = await requestMeta();
  await writeAudit(db, {
    actor: { id: user.userId, email: user.email },
    action: "password.change",
    ip,
  });
  return { ok: true, message: "Password changed. Other sessions were signed out." };
}
