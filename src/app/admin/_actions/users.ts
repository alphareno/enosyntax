"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { requireDb } from "@/lib/db/client";
import { adminUsers } from "@/lib/db/schema";
import { assertSameOrigin, requestMeta, requireUser } from "@/lib/auth/dal";
import { createUser, ROLES, type Role } from "@/lib/auth/users";
import { deleteAllSessions } from "@/lib/auth/sessions";
import { writeAudit } from "@/lib/audit";
import type { FormState } from "./types";

export async function createUserAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await assertSameOrigin();
  const actor = await requireUser("owner");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const role = String(formData.get("role") ?? "editor");
  if (!ROLES.includes(role as Role)) return { errors: { role: "Invalid role." } };
  const db = requireDb();
  try {
    const u = await createUser(db, { email, password, role: role as Role });
    const { ip } = await requestMeta();
    await writeAudit(db, {
      actor: { id: actor.userId, email: actor.email },
      action: "user.create",
      target: u.id,
      meta: { email: u.email, role: u.role },
      ip,
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "";
    if (/Invalid email/.test(msg)) return { errors: { email: "Invalid email." } };
    if (/Password/.test(msg)) return { errors: { password: msg } };
    if (/unique|duplicate|Failed query/i.test(msg)) return { errors: { email: "Email already registered." } };
    return { message: "Could not create user." };
  }
  revalidatePath("/admin/users");
  return { ok: true, message: "User created." };
}

export async function setUserDisabledAction(formData: FormData): Promise<void> {
  await assertSameOrigin();
  const actor = await requireUser("owner");
  const id = String(formData.get("id") ?? "");
  const disabled = formData.get("disabled") === "1";
  if (!/^[0-9a-f-]{36}$/.test(id) || id === actor.userId) return;
  const db = requireDb();
  await db.update(adminUsers).set({ disabled }).where(eq(adminUsers.id, id));
  if (disabled) await deleteAllSessions(db, id);
  const { ip } = await requestMeta();
  await writeAudit(db, {
    actor: { id: actor.userId, email: actor.email },
    action: disabled ? "user.disable" : "user.enable",
    target: id,
    ip,
  });
  revalidatePath("/admin/users");
}
